package routes

import (
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	"github.com/jackc/pgx/v5/pgxpool"

	apphandlers "github.com/church-connect/backend/internal/handlers"
)

func Register(databaseAvailable bool, corsOrigin string, pool ...*pgxpool.Pool) *chi.Mux {
	var databasePool *pgxpool.Pool
	if len(pool) > 0 {
		databasePool = pool[0]
	}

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
		api.Route("/branches", func(branches chi.Router) {
			branches.Get("/", apphandlers.BranchList(databasePool))
			branches.Post("/", apphandlers.CreateBranch(databasePool))
			branches.Get("/{branchId}", apphandlers.BranchDetail(databasePool))
			branches.Put("/{branchId}", apphandlers.UpdateBranch(databasePool))
			branches.Get("/{branchId}/events", apphandlers.BranchEvents(databasePool))
			branches.Get("/{branchId}/sermons", apphandlers.BranchSermons(databasePool))
			branches.Get("/{branchId}/administrators", apphandlers.BranchAdministrators(databasePool))
			branches.Post("/{branchId}/administrators", apphandlers.AssignBranchAdministrator(databasePool))
			branches.Delete("/{branchId}/administrators/{userId}", apphandlers.RemoveBranchAdministrator(databasePool))
		})
		api.Route("/events", func(events chi.Router) {
			events.Get("/", apphandlers.EventList(databasePool))
			events.Get("/{eventId}", apphandlers.EventDetail(databasePool))
		})
		api.Route("/sermons", func(sermons chi.Router) { sermons.Get("/", apphandlers.SermonList(databasePool)) })
		api.Route("/announcements", func(announcements chi.Router) { announcements.Get("/", apphandlers.AnnouncementList(databasePool)) })
		api.Get("/homepage", apphandlers.Home(databasePool))
		api.Route("/integrations/facebook", func(facebook chi.Router) { facebook.Get("/", apphandlers.Placeholder("Facebook integration")) })
		api.Get("/admin/branches", apphandlers.AdminBranchList(databasePool))
	})

	return router
}
