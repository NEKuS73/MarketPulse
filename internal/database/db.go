package database

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"time"

	_ "github.com/lib/pq"
	"golang.org/x/crypto/bcrypt"
)

var DB *sql.DB

func InitDB() {

	// ПОДКЛЮЧЕНИЕ К БДШКЕ ЧЕРЕЗ ХОСТ
	host := os.Getenv("DB_HOST")
	if host == "" {
		host = "localhost"
	}
	connStr := fmt.Sprintf("user=postgres password=secret dbname=postgres sslmode=disable host=%s port=5432", host)
	var err error
	DB, err = sql.Open("postgres", connStr)
	if err != nil {
		log.Fatal("❌ Ошибка подключения к БД:", err)
	}

	if err := DB.Ping(); err != nil {
		log.Fatal("❌ БД не отвечает:", err)
	}

	//ЮЗЕР ТАБЛИЦА
	createUsersTable := `
	CREATE TABLE IF NOT EXISTS users (
		id SERIAL PRIMARY KEY,
		email VARCHAR(255) UNIQUE NOT NULL,
		username VARCHAR(255) UNIQUE NOT NULL,
		password_hash VARCHAR(255) NOT NULL,
		role VARCHAR(50) DEFAULT 'user',
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);`
	_, err = DB.Exec(createUsersTable)
	if err != nil {
		log.Fatal("❌ Ошибка создания таблицы users:", err)
	}

	var exists bool
	err = DB.QueryRow(`SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'chat_history')`).Scan(&exists)
	if err == nil && exists {
		_, _ = DB.Exec(`ALTER TABLE chat_history ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;`)
	} else {
		createHistoryTable := `
		CREATE TABLE IF NOT EXISTS chat_history (
			id SERIAL PRIMARY KEY,
			user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
			question TEXT,
			answer TEXT,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		);`
		_, err = DB.Exec(createHistoryTable)
		if err != nil {
			log.Fatal("❌ Ошибка создания таблицы chat_history:", err)
		}
	}
	indexes := []string{
		`CREATE INDEX IF NOT EXISTS idx_chat_history_user_id ON chat_history(user_id);`,
		`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`,
		`CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);`,
	}
	for _, idx := range indexes {
		DB.Exec(idx)
	}
	fmt.Println("✅ Индексы БД проверены/созданы!")

	// АДМИНКА
	seedAdmin()

	fmt.Println("✅ База данных PostgreSQL успешно подключена и обновлена!")
}

func seedAdmin() {
	var adminID int
	err := DB.QueryRow("SELECT id FROM users WHERE role = 'admin' LIMIT 1").Scan(&adminID)

	if err == sql.ErrNoRows {
		// СОЗДАНИЕ АДМИНА(ЛОГИН: admin, ПАРОЛЬ: admin123) МОК
		hash, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		query := `INSERT INTO users (email, username, password_hash, role) VALUES ($1, $2, $3, 'admin') RETURNING id`
		err = DB.QueryRow(query, "admin@marketpulse.com", "admin", string(hash)).Scan(&adminID)
		if err != nil {
			log.Println("⚠️ Не удалось создать админа:", err)
			return
		}
		fmt.Println("👑 Создан аккаунт Админа: Логин 'admin', Пароль 'admin123'")

		_, _ = DB.Exec(`UPDATE chat_history SET user_id = $1 WHERE user_id IS NULL`, adminID)
	}
}

// СОХРАНЕНИЕ ДАННЫХ В БД
func SaveToHistory(userID int, question, answer string) {
	query := `INSERT INTO chat_history (user_id, question, answer) VALUES ($1, $2, $3)`
	_, err := DB.Exec(query, userID, question, answer)
	if err != nil {
		log.Println("❌ Ошибка сохранения в БД:", err)
	} else {
		log.Println("💾 История диалога сохранена в PostgreSQL для юзера:", userID)
	}
}

// ВОЗВРАТ СООБЩЕНИЙ
func GetHistory(userID int, limit int) ([]map[string]string, error) {
	query := `SELECT question, answer FROM chat_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`
	rows, err := DB.Query(query, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var history []map[string]string
	for rows.Next() {
		var q, a string
		if err := rows.Scan(&q, &a); err != nil {
			continue
		}
		history = append([]map[string]string{
			{"role": "user", "content": q},
			{"role": "assistant", "content": a},
		}, history...)
	}
	return history, nil
}

type User struct {
	ID        int       `json:"id"`
	Email     string    `json:"email"`
	Username  string    `json:"username"`
	Role      string    `json:"role"`
	CreatedAt time.Time `json:"created_at"`
}

func GetAllUsers() ([]User, error) {
	query := `SELECT id, email, username, role, created_at FROM users ORDER BY created_at DESC`
	rows, err := DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []User
	for rows.Next() {
		var u User
		if err := rows.Scan(&u.ID, &u.Email, &u.Username, &u.Role, &u.CreatedAt); err != nil {
			continue
		}
		users = append(users, u)
	}
	return users, nil
}
