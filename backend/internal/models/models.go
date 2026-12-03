package models

import "time"

type Role struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type Branch struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Slug      string    `json:"slug"`
	Address   string    `json:"address,omitempty"`
	City      string    `json:"city,omitempty"`
	Country   string    `json:"country,omitempty"`
	IsActive  bool      `json:"isActive"`
	CreatedAt time.Time `json:"createdAt"`
}

type Event struct {
	ID          string     `json:"id"`
	BranchID    *string    `json:"branchId,omitempty"`
	Title       string     `json:"title"`
	Slug        string     `json:"slug"`
	Description string     `json:"description,omitempty"`
	StartsAt    time.Time  `json:"startsAt"`
	EndsAt      *time.Time `json:"endsAt,omitempty"`
	IsPublished bool       `json:"isPublished"`
}

type Sermon struct {
	ID          string     `json:"id"`
	BranchID    *string    `json:"branchId,omitempty"`
	Title       string     `json:"title"`
	Slug        string     `json:"slug"`
	Description string     `json:"description,omitempty"`
	VideoURL    string     `json:"videoUrl,omitempty"`
	PreachedAt  *time.Time `json:"preachedAt,omitempty"`
	IsPublished bool       `json:"isPublished"`
}

type Announcement struct {
	ID          string    `json:"id"`
	BranchID    *string   `json:"branchId,omitempty"`
	Title       string    `json:"title"`
	Body        string    `json:"body"`
	IsPublished bool      `json:"isPublished"`
	CreatedAt   time.Time `json:"createdAt"`
}
