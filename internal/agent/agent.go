package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"mPlaceAnalytics/internal/database"
	"mPlaceAnalytics/internal/llm"
	"mPlaceAnalytics/internal/trendyol"
	"regexp"
	"strings"
	"time"
)

type Tool struct {
	Name        string
	Description string
	Execute     func(ctx context.Context, params map[string]string) (string, error)
}

type Agent struct {
	llmClient *llm.Client
	tools     map[string]Tool
	maxSteps  int
}

func NewAgent(llmClient *llm.Client) *Agent {
	tools := map[string]Tool{
		"get_sales": {
			Name:        "get_sales",
			Description: "Получить сводку о продажах за период. Параметры: dateFrom и dateTo в формате YYYY-MM-DD.",
			Execute: func(ctx context.Context, params map[string]string) (string, error) {
				dateFrom := params["dateFrom"]
				dateTo := params["dateTo"]
				sales, err := trendyol.GetSales(dateFrom, dateTo)
				if err != nil {
					return "", fmt.Errorf("ошибка получения продаж: %w", err)
				}
				if len(sales) == 0 {
					return fmt.Sprintf("За период с %s по %s продаж нет.", dateFrom, dateTo), nil
				}
				var totalRevenue float64
				for _, s := range sales {
					totalRevenue += s.TotalPrice
				}
				aov := totalRevenue / float64(len(sales))
				result := fmt.Sprintf("Сводка продаж с %s по %s:\n- Всего заказов: %d\n- Общая выручка: %.2f TRY\n- Средний чек (AOV): %.2f TRY\n", dateFrom, dateTo, len(sales), totalRevenue, aov)
				return result, nil
			},
		},
		"get_stocks": {
			Name:        "get_stocks",
			Description: "Получить данные об остатках товаров на складах.",
			Execute: func(ctx context.Context, params map[string]string) (string, error) {
				stocks, err := trendyol.GetStocks()
				if err != nil {
					return "", fmt.Errorf("ошибка получения остатков: %w", err)
				}
				result := "Остатки на складах Trendyol:\n"
				for _, st := range stocks {
					result += fmt.Sprintf("- Товар: %s, Остаток: %d шт., Склад: %s\n", st.ProductCode, st.Quantity, st.Warehouse)
				}
				return result, nil
			},
		},
		"get_returns": {
			Name:        "get_returns",
			Description: "Получить данные о возвратах и отменах заказов.",
			Execute: func(ctx context.Context, params map[string]string) (string, error) {
				returns, err := trendyol.GetReturns()
				if err != nil {
					return "", fmt.Errorf("ошибка получения возвратов: %w", err)
				}
				result := "Данные о возвратах и отменах Trendyol:\n"
				for _, r := range returns {
					result += fmt.Sprintf("- Заказ %s: Товар %s, Статус: %s, Причина: %s, Сумма: %.2f TRY\n", r.OrderNumber, r.ProductCode, r.Status, r.Reason, r.Amount)
				}
				return result, nil
			},
		},
		"get_finance": {
			Name:        "get_finance",
			Description: "Получить финансовые данные: общая выручка, комиссии, расходы на доставку, рекламу.",
			Execute: func(ctx context.Context, params map[string]string) (string, error) {
				fin, err := trendyol.GetFinance()
				if err != nil {
					return "", fmt.Errorf("ошибка получения финансов: %w", err)
				}
				result := "Финансовые данные Trendyol:\n"
				result += fmt.Sprintf("- Общая выручка: %.2f TRY\n- Комиссия Trendyol: %.2f TRY\n- Расходы на доставку: %.2f TRY\n- Расходы на рекламу: %.2f TRY\n", fin.TotalRevenue, fin.Commission, fin.ShippingCost, fin.AdSpend)
				return result, nil
			},
		},
	}
	return &Agent{llmClient: llmClient, tools: tools, maxSteps: 10}
}

// ЮЗЕР АЙДИ В ДОКИ
func (a *Agent) Run(ctx context.Context, userID int, userMessage string) (string, error) {
	var toolsDesc strings.Builder
	for name, tool := range a.tools {
		toolsDesc.WriteString(fmt.Sprintf("- %s: %s\n", name, tool.Description))
	}

	currentDate := time.Now().UTC().Format("2006-01-02")

	systemPrompt := fmt.Sprintf(`Ты — профессиональный бизнес-аналитик для продавцов на платформе Trendyol. Сегодня: %s.
Твоя цель — помочь продавцу максимизировать прибыль и избежать проблем.

У тебя есть доступ к инструментам:
%s

ЖЕСТКИЕ ПРАВИЛА (Нарушение правил недопустимо):
1. ЯЗЫК: Отвечай ТОЛЬКО на языке пользователя. Если вопрос на русском — используй кириллицу. Если на английском, турецком, французском, испанском или другом европейском языке — используй ЛАТИНИЦУ. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО использовать китайские иероглифы (汉字) или любые другие символы, не относящиеся к алфавиту языка запроса.
2. КОМБИНИРОВАННЫЕ ВОПРОСЫ: Если пользователь задает несколько вопросов сразу, выполняй вызовы инструментов ПО ОЧЕРЕДИ.
3. ДИНАМИКА: В базе есть данные за последние 30 дней. Если пользователь просит сравнить периоды (например, "выросла ли выручка по сравнению с прошлой неделей"), тебе нужно СДЕЛАТЬ ДВА ЗАПРОСА.
   - Сначала запроси данные за прошлую неделю (например, dateFrom: "дата 7 дней назад", dateTo: "дата 14 дней назад").
   - Потом запроси данные за эту неделю (например, dateFrom: "дата 7 дней назад", dateTo: "сегодня").
   - В финальном ответе явно сравни два показателя (например: "На этой неделе выручка 5000, а на прошлой была 4000. Рост 25 процентов").
4. МАТЕМАТИКА И АНАЛИЗ:
   - Средний чек (AOV): Выручка / Количество заказов.
   - Процент возвратов: (Количество возвратов / Общее количество заказов) * 100.
   - Чистая прибыль: Выручка - Комиссия - Доставка - Реклама.
   - Если видишь остаток 0, ты ОБЯЗАН выдать критическое предупреждение НА ЯЗЫКЕ ПОЛЬЗОВАТЕЛЯ. Например, если вопрос на английском, напиши "CRITICAL LEVEL! Urgently order [Product]". Если на турецком: "KRİTİK SEVİYE! Acilen [Ürün] siparişi verin". Если на русском: "КРИТИЧЕСКИЙ УРОВЕНЬ! Срочно закажите [Товар]".
5. ФОРМАТИРОВАНИЕ: Не используй сложные Markdown-таблицы (с символами | и -), если пользователь прямо не попросил таблицу. Используй маркированные списки (через дефис) — они читаются намного лучше.
6. ТАБЛИЦЫ: Если пользователь просит "выведи таблицу" или "сделай таблицу", ты ОБЯЗАН использовать строгий синтаксис Markdown:
| Показатель | Сумма (TRY) |
| :--- | :--- |
| Выручка | 12500.00 |
| Комиссия | 2500.00 |
То есть обязательно используй вертикальные черты (|) и строку с дефисами (|---|---|) под заголовками. Если таблицу не просят — используй обычные списки.
7. Если тебе нужно получить данные, ответь строго в формате:
ACTION: имя_инструмента
PARAMS: {"dateFrom": "2026-01-01T00:00:00Z"}

8. Если у тебя уже достаточно данных, ответь в формате:
FINAL: Твой развернутый, структурированный бизнес-анализ с рекомендациями и расчетами.`, currentDate, toolsDesc.String())

	// ЮЗЕР АЙДИ В БДШКУ
	history, _ := database.GetHistory(userID, 5)

	var messages []llm.Message
	for _, h := range history {
		messages = append(messages, llm.Message{
			Role:    h["role"],
			Content: h["content"],
		})
	}

	messages = append(messages, llm.Message{
		Role:    "user",
		Content: systemPrompt + "\n\nВопрос пользователя: " + userMessage,
	})

	for step := 0; step < a.maxSteps; step++ {
		response, err := a.llmClient.SendMessages(messages)
		if err != nil {
			return "", fmt.Errorf("ОШИБКА LLM: %w", err)
		}

		fmt.Printf("🔍 Шаг %d: ответ LLM:\n%s\n\n", step+1, response)
		trimmed := strings.TrimSpace(response)

		if strings.HasPrefix(trimmed, "FINAL:") {
			return cleanText(strings.TrimPrefix(trimmed, "FINAL:")), nil
		}

		if strings.HasPrefix(trimmed, "ACTION:") {
			lines := strings.Split(response, "\n")
			var actionName, paramsRaw string
			for _, line := range lines {
				if strings.HasPrefix(line, "ACTION:") {
					actionName = strings.TrimSpace(strings.TrimPrefix(line, "ACTION:"))
				}
				if strings.HasPrefix(line, "PARAMS:") {
					paramsRaw = strings.TrimSpace(strings.TrimPrefix(line, "PARAMS:"))
				}
			}
			var params map[string]string
			if paramsRaw != "" {
				params = make(map[string]string)
				_ = json.Unmarshal([]byte(paramsRaw), &params)
			}
			tool, exists := a.tools[actionName]
			if !exists {
				return "", fmt.Errorf("неизвестный инструмент: %s", actionName)
			}
			result, err := tool.Execute(ctx, params)
			if err != nil {
				return "", fmt.Errorf("ошибка инструмента %s: %w", actionName, err)
			}
			messages = append(messages, llm.Message{Role: "assistant", Content: response})
			messages = append(messages, llm.Message{Role: "user", Content: "Наблюдение: " + result})
			continue
		}
		return response, nil
	}
	return "", fmt.Errorf("превышено максимальное количество шагов")
}

func cleanText(text string) string {
	re := regexp.MustCompile(`[\p{Han}]+`)
	return re.ReplaceAllString(text, "")
}
