package config

import "os"

type Config struct {
	OpenRouterKey string
}

func Load() Config {
	return Config{
		OpenRouterKey: os.Getenv("OPENROUTER_API_KEY"),
	}
}
