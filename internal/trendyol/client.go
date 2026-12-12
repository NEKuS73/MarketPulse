package trendyol

import (
	"encoding/json"
	"fmt"
	"math/rand"
	"time"
)

type TrendyolSale struct {
	OrderNumber string  `json:"orderNumber"`
	ProductCode string  `json:"productCode"`
	Quantity    int     `json:"quantity"`
	TotalPrice  float64 `json:"totalPrice"`
	Status      string  `json:"status"`
	Date        string  `json:"date"`
}

// ГЕНЕРАЦИЯ ЗАКАЗОВ РАНДОМНО
func generateSales() []TrendyolSale {
	rand.Seed(42)
	var sales []TrendyolSale
	products := []string{"TSHIRT-RED-XL", "JEANS-BLUE-M", "HOODIE-BLACK-L", "SHOES-WHITE-42"}
	statuses := []string{"Created", "Shipped", "Delivered"}

	now := time.Now()
	for i := 0; i < 150; i++ {
		// Случайная дата от 30 дней назад до сегодня
		daysAgo := rand.Intn(30)
		date := now.AddDate(0, 0, -daysAgo).Format("2006-01-02")

		price := float64(rand.Intn(1000) + 100)
		qty := rand.Intn(3) + 1

		sales = append(sales, TrendyolSale{
			OrderNumber: fmt.Sprintf("TY-%d", 1000+i),
			ProductCode: products[rand.Intn(len(products))],
			Quantity:    qty,
			TotalPrice:  price * float64(qty),
			Status:      statuses[rand.Intn(len(statuses))],
			Date:        date,
		})
	}
	return sales
}

// ФИЛЬТР ДАННЫХ ПО ДАТЕ
func GetSales(dateFrom, dateTo string) ([]TrendyolSale, error) {
	fmt.Printf("🇹🇷 Запрос к MOCK API Trendyol (ПРОДАЖИ с %s по %s)\n", dateFrom, dateTo)
	allSales := generateSales()

	if dateFrom == "" || dateTo == "" {
		return allSales, nil
	}

	var filtered []TrendyolSale
	fromTime, _ := time.Parse("2006-01-02", dateFrom)
	toTime, _ := time.Parse("2006-01-02", dateTo)

	for _, s := range allSales {
		saleTime, _ := time.Parse("2006-01-02", s.Date)
		if (saleTime.Equal(fromTime) || saleTime.After(fromTime)) && (saleTime.Equal(toTime) || saleTime.Before(toTime)) {
			filtered = append(filtered, s)
		}
	}
	return filtered, nil
}

type TrendyolReturn struct {
	OrderNumber string  `json:"orderNumber"`
	ProductCode string  `json:"productCode"`
	Status      string  `json:"status"`
	Reason      string  `json:"reason"`
	Amount      float64 `json:"amount"`
}

func GetReturns() ([]TrendyolReturn, error) {
	fmt.Println("🇹🇷 Запрос к MOCK API Trendyol (ВОЗВРАТЫ/ОТМЕНЫ)")
	mockJSON := `[
		{"orderNumber": "TY-1004", "productCode": "JEANS-BLUE-M", "status": "Cancelled", "reason": "Out of stock", "amount": 800.00},
		{"orderNumber": "TY-1005", "productCode": "TSHIRT-RED-XL", "status": "Returned", "reason": "Wrong size", "amount": 450.50}
	]`
	var returns []TrendyolReturn
	_ = json.Unmarshal([]byte(mockJSON), &returns)
	return returns, nil
}

type TrendyolStock struct {
	ProductCode string `json:"productCode"`
	Quantity    int    `json:"quantity"`
	Warehouse   string `json:"warehouse"`
}

func GetStocks() ([]TrendyolStock, error) {
	fmt.Println("🇹🇷 Запрос к MOCK API Trendyol (ОСТАТКИ)")
	mockJSON := `[
		{"productCode": "TSHIRT-RED-XL", "quantity": 5, "warehouse": "Istanbul Main"},
		{"productCode": "JEANS-BLUE-M", "quantity": 0, "warehouse": "Ankara Hub"},
		{"productCode": "HOODIE-BLACK-L", "quantity": 12, "warehouse": "Istanbul Main"}
	]`
	var stocks []TrendyolStock
	_ = json.Unmarshal([]byte(mockJSON), &stocks)
	return stocks, nil
}

type TrendyolFinance struct {
	TotalRevenue float64 `json:"totalRevenue"`
	Commission   float64 `json:"commission"`
	ShippingCost float64 `json:"shippingCost"`
	AdSpend      float64 `json:"adSpend"`
}

func GetFinance() (TrendyolFinance, error) {
	fmt.Println("🇹🇷 Запрос к MOCK API Trendyol (ФИНАНСЫ)")
	mockJSON := `{"totalRevenue": 12500.00, "commission": 2500.00, "shippingCost": 800.00, "adSpend": 1200.00}`
	var finance TrendyolFinance
	_ = json.Unmarshal([]byte(mockJSON), &finance)
	return finance, nil
}
