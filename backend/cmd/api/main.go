package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/church-connect/backend/internal/config"
	"github.com/church-connect/backend/internal/database"
	"github.com/church-connect/backend/internal/routes"
)

func main() {
	cfg := config.Load()
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	pool, err := database.Connect(ctx, cfg.DatabaseURL)
	databaseAvailable := err == nil
	if pool != nil {
		defer pool.Close()
	}
	if err != nil {
		log.Printf("warning: database unavailable: %v", err)
	}

	router := routes.Register(databaseAvailable, cfg.CORSOrigin, pool)
	server := &http.Server{
		Addr:              fmt.Sprintf(":%s", cfg.AppPort),
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("Church Connect API listening on http://localhost:%s", cfg.AppPort)
	if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatal(err)
	}
}
