package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"strings"
	"time"

	"mPlaceAnalytics/internal/agent"
	"mPlaceAnalytics/internal/auth"
	"mPlaceAnalytics/internal/config"
	"mPlaceAnalytics/internal/database"
	"mPlaceAnalytics/internal/llm"

	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
)

// СТРУКТУРЫ
type AskRequest struct {
	Question string `json:"question"`
}

type AskResponse struct {
	Answer string `json:"answer"`
}

type AuthRequest struct {
	Email    string `json:"email"`
	Username string `json:"username"`
	Password string `json:"password"`
}

type AuthResponse struct {
	Token    string `json:"token"`
	Username string `json:"username"`
	Role     string `json:"role"`
}

var agentInstance *agent.Agent

// ОБРАБОТЧИКИ ЧАТА(ЗАЩИЩЕННЫЕ)
func askHandler(w http.ResponseWriter, r *http.Request) {
	userID, _ := r.Context().Value("userID").(int)
	username, _ := r.Context().Value("username").(string)

	var req AskRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	//ЛОГИРОВАНИЕ
	log.Printf("📨 [%s] User '%s' (ID:%d) asks: %s",
		time.Now().Format("15:04:05"), username, userID, req.Question)

	ctx, cancel := context.WithTimeout(context.Background(), 120*time.Second)
	defer cancel()

	answer, err := agentInstance.Run(ctx, userID, req.Question)
	if err != nil {
		log.Printf("❌ Agent error for user %d: %v", userID, err)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusServiceUnavailable) // 503
		json.NewEncoder(w).Encode(map[string]string{
			"answer": "⚠️ The AI service is temporarily unavailable. Please try again in a minute.",
		})
		return
	}

	database.SaveToHistory(userID, req.Question, answer)
	log.Printf("✅ [%s] Answer sent to user '%s'", time.Now().Format("15:04:05"), username)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(AskResponse{Answer: answer})
}

func historyHandler(w http.ResponseWriter, r *http.Request) {
	userID, _ := r.Context().Value("userID").(int)
	history, _ := database.GetHistory(userID, 20)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(history)
}

// ОБРАБОТЧИКИ АВТОРИЗАЦИИ
func registerHandler(w http.ResponseWriter, r *http.Request) {
	var req AuthRequest
	json.NewDecoder(r.Body).Decode(&req)
	hash, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)

	var id int
	err := database.DB.QueryRow(`INSERT INTO users (email, username, password_hash, role) VALUES ($1, $2, $3, 'user') RETURNING id`, req.Email, req.Username, string(hash)).Scan(&id)
	if err != nil {
		http.Error(w, "Exists", http.StatusConflict)
		return
	}
	token, _ := auth.GenerateToken(id, req.Username, "user")
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(AuthResponse{Token: token, Username: req.Username, Role: "user"})
}

func loginHandler(w http.ResponseWriter, r *http.Request) {
	var req AuthRequest
	json.NewDecoder(r.Body).Decode(&req)

	var id int
	var username, hash, role string
	err := database.DB.QueryRow(`SELECT id, username, password_hash, role FROM users WHERE email = $1 OR username = $1`, req.Email).Scan(&id, &username, &hash, &role)
	if err != nil {
		http.Error(w, "Invalid", http.StatusUnauthorized)
		return
	}
	if err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(req.Password)); err != nil {
		http.Error(w, "Invalid", http.StatusUnauthorized)
		return
	}
	token, _ := auth.GenerateToken(id, username, role)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(AuthResponse{Token: token, Username: username, Role: role})
}

// ОБРАБОТЧИК АДМИНКИ
func adminGetUsersHandler(w http.ResponseWriter, r *http.Request) {
	users, err := database.GetAllUsers()
	if err != nil {
		http.Error(w, "DB Error", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(users)
}

// МИДЛВЕЙР
func authMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		authHeader := r.Header.Get("Authorization")
		if authHeader == "" {
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}
		tokenString := strings.Replace(authHeader, "Bearer ", "", 1)
		claims, err := auth.ValidateToken(tokenString)
		if err != nil {
			http.Error(w, "Invalid token", http.StatusUnauthorized)
			return
		}
		ctx := context.WithValue(r.Context(), "userID", claims.UserID)
		ctx = context.WithValue(ctx, "username", claims.Username)
		ctx = context.WithValue(ctx, "role", claims.Role)
		next(w, r.WithContext(ctx))
	}
}

// МИДДЛВЕЙР ДЛЯ АДМИНОВ
func adminMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		role, _ := r.Context().Value("role").(string)
		if role != "admin" {
			http.Error(w, "Access denied. Admins only.", http.StatusForbidden)
			return
		}
		next(w, r)
	}
}

func enableCORS(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			return
		}
		next(w, r)
	}
}

func main() {
	godotenv.Load()
	cfg := config.Load()
	database.InitDB()
	llmClient := llm.NewClient(cfg.OpenRouterKey)
	agentInstance = agent.NewAgent(llmClient)

	//ПАБЛИКИ
	http.HandleFunc("/api/register", enableCORS(registerHandler))
	http.HandleFunc("/api/login", enableCORS(loginHandler))

	//ЗАЩИЩЕННЫЕ ДЛЯ ЮЗЕРА
	http.HandleFunc("/api/ask", enableCORS(authMiddleware(askHandler)))
	http.HandleFunc("/api/history", enableCORS(authMiddleware(historyHandler)))

	//ЗАЩИЩЕННЫЕ ДЛЯ АДМИНА
	http.HandleFunc("/api/admin/users", enableCORS(authMiddleware(adminMiddleware(adminGetUsersHandler))))

	log.Println("🚀 Сервер запущен на http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
