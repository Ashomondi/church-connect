package config

import (
	"os"
)

type Config struct {
	AppPort     string
	DatabaseURL string
	JWTSecret   string
	CORSOrigin  string
}

func Load() Config {
	return Config{
		AppPort:     value("APP_PORT", "8080"),
		DatabaseURL: value("DATABASE_URL", "postgres://church:church@localhost:5432/church_connect?sslmode=disable"),
		JWTSecret:   value("JWT_SECRET", "development-only-change-me"),
		CORSOrigin:  value("CORS_ORIGIN", "http://localhost:5173"),
	}
}

func value(key, fallback string) string {
	if current := os.Getenv(key); current != "" {
		return current
	}
	return fallback
}
