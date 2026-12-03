package routes

import (
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"

	apphandlers "github.com/church-connect/backend/internal/handlers"
)

func Register(databaseAvailable bool, corsOrigin string) *chi.Mux {
	router := chi.NewRouter()
	router.Use(middleware.RequestID)
	router.Use(middleware.RealIP)
	router.Use(middleware.Logger)
	router.Use(middleware.Recoverer)
	router.Use(cors.Handler(cors.Options{
		AllowedOrigins: []string{corsOrigin},
		AllowedMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"Accept", "Authorization", "Content-Type"},
	}))

	router.Get("/health", apphandlers.Health(databaseAvailable))
	router.Route("/api/v1", func(api chi.Router) {
		api.Get("/auth", apphandlers.Placeholder("authentication"))
		api.Route("/users", func(users chi.Router) { users.Get("/", apphandlers.Placeholder("users and roles")) })
		api.Route("/branches", func(branches chi.Router) { branches.Get("/", apphandlers.Placeholder("branches")) })
		api.Route("/events", func(events chi.Router) { events.Get("/", apphandlers.Placeholder("events")) })
		api.Route("/sermons", func(sermons chi.Router) { sermons.Get("/", apphandlers.Placeholder("sermons")) })
		api.Route("/announcements", func(announcements chi.Router) { announcements.Get("/", apphandlers.Placeholder("announcements")) })
		api.Route("/integrations/facebook", func(facebook chi.Router) { facebook.Get("/", apphandlers.Placeholder("Facebook integration")) })
	})

	return router
}
