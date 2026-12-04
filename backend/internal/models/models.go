package models

import "time"

type Role struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type Branch struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Slug        string    `json:"slug"`
	Description string    `json:"description,omitempty"`
	Address     string    `json:"address,omitempty"`
	City        string    `json:"city,omitempty"`
	Country     string    `json:"country,omitempty"`
	Phone       string    `json:"phone,omitempty"`
	Email       string    `json:"email,omitempty"`
	IsActive    bool      `json:"isActive"`
	CreatedAt   time.Time `json:"createdAt"`
}

type Event struct {
	ID           string     `json:"id"`
	BranchID     *string    `json:"branchId,omitempty"`
	BranchName   string     `json:"branchName,omitempty"`
	CategoryName string     `json:"categoryName,omitempty"`
	Title        string     `json:"title"`
	Slug         string     `json:"slug"`
	Description  string     `json:"description,omitempty"`
	Location     string     `json:"location,omitempty"`
	StartsAt     time.Time  `json:"startsAt"`
	EndsAt       *time.Time `json:"endsAt,omitempty"`
	IsPublished  bool       `json:"isPublished"`
}

type Sermon struct {
	ID           string     `json:"id"`
	BranchID     *string    `json:"branchId,omitempty"`
	BranchName   string     `json:"branchName,omitempty"`
	SpeakerName  string     `json:"speakerName,omitempty"`
	Title        string     `json:"title"`
	Slug         string     `json:"slug"`
	Description  string     `json:"description,omitempty"`
	VideoURL     string     `json:"videoUrl,omitempty"`
	ThumbnailURL string     `json:"thumbnailUrl,omitempty"`
	PreachedAt   *time.Time `json:"preachedAt,omitempty"`
	SeriesName   string     `json:"seriesName,omitempty"`
	IsPublished  bool       `json:"isPublished"`
}

type Announcement struct {
	ID          string     `json:"id"`
	BranchID    *string    `json:"branchId,omitempty"`
	BranchName  string     `json:"branchName,omitempty"`
	Title       string     `json:"title"`
	Body        string     `json:"body"`
	StartsAt    *time.Time `json:"startsAt,omitempty"`
	EndsAt      *time.Time `json:"endsAt,omitempty"`
	IsPublished bool       `json:"isPublished"`
	CreatedAt   time.Time  `json:"createdAt"`
}

type ChurchProfile struct {
	ID           int       `json:"id"`
	Name         string    `json:"name"`
	Tagline      string    `json:"tagline,omitempty"`
	Introduction string    `json:"introduction,omitempty"`
	Phone        string    `json:"phone,omitempty"`
	Email        string    `json:"email,omitempty"`
	Address      string    `json:"address,omitempty"`
	Website      string    `json:"website,omitempty"`
	UpdatedAt    time.Time `json:"updatedAt"`
}

type BranchAdministrator struct {
	ID       string `json:"id"`
	FullName string `json:"fullName"`
	Email    string `json:"email"`
	IsActive bool   `json:"isActive"`
}

type UserOption struct {
	ID       string `json:"id"`
	FullName string `json:"fullName"`
	Email    string `json:"email"`
}
