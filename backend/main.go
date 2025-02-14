package main

import (
    "encoding/json"      // untuk menangani JSON
    "github.com/gorilla/mux"    // untuk routing HTTP
    "github.com/rs/cors"        // untuk menangani CORS
    "log"               // untuk logging
    "net/http"          // untuk server HTTP
    "time"             // untuk menangani waktu
)

// Struktur data untuk Todo
// Ini seperti membuat template untuk data yang akan disimpan
type Todo struct {
    ID        string    `json:"id"`         // ID unik untuk setiap todo
    Title     string    `json:"title"`      // Judul/isi todo
    Completed bool      `json:"completed"`  // Status todo (selesai/belum)
    CreatedAt time.Time `json:"created_at"` // Waktu pembuatan todo
}

// Slice (array dinamis) untuk menyimpan todos
// Ini seperti database sementara di memory
var todos []Todo

func main() {
    // Membuat router baru menggunakan gorilla/mux
    router := mux.NewRouter()

    // Inisialisasi slice todos kosong
    todos = make([]Todo, 0)

    // Mendefinisikan routes (endpoint API)
    // Setiap route memiliki path dan method HTTP yang berbeda
    router.HandleFunc("/api/todos", getTodos).Methods("GET")       // untuk mengambil semua todos
    router.HandleFunc("/api/todos", createTodo).Methods("POST")    // untuk membuat todo baru
    router.HandleFunc("/api/todos/{id}", updateTodoStatus).Methods("PUT")    // untuk mengupdate status todo
    router.HandleFunc("/api/todos/{id}/edit", updateTodoTitle).Methods("PUT")    // untuk mengupdate judul todo
    router.HandleFunc("/api/todos/{id}", deleteTodo).Methods("DELETE") // untuk menghapus todo

    // Konfigurasi CORS (Cross Origin Resource Sharing)
    // Ini penting agar frontend bisa mengakses API
    c := cors.New(cors.Options{
        AllowedOrigins: []string{"http://localhost:5173"},  // origin yang diizinkan
        AllowedMethods: []string{"GET", "POST", "PUT", "DELETE"}, // method yang diizinkan
        AllowedHeaders: []string{"Content-Type"},           // header yang diizinkan
    })

    // Membungkus router dengan middleware CORS
    handler := c.Handler(router)

    // Menjalankan server di port 8080
    log.Println("Server starting on :8080...")
    log.Fatal(http.ListenAndServe(":8080", handler))
}

// Handler untuk mengambil semua todos
func getTodos(w http.ResponseWriter, r *http.Request) {
    // Set header response sebagai JSON
    w.Header().Set("Content-Type", "application/json")
    // Mengirim todos sebagai response JSON
    json.NewEncoder(w).Encode(todos)
}

// Handler untuk membuat todo baru
func createTodo(w http.ResponseWriter, r *http.Request) {
    // Membuat variabel todo baru
    var todo Todo
    // Decode JSON dari request body ke variabel todo
    _ = json.NewDecoder(r.Body).Decode(&todo)
    
    // Generate ID menggunakan timestamp
    todo.ID = time.Now().Format("20060102150405")
    // Set waktu pembuatan
    todo.CreatedAt = time.Now()
    
    // Menambahkan todo baru ke slice todos
    todos = append(todos, todo)
    
    // Mengirim todo yang baru dibuat sebagai response
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(todo)
}

// Handler untuk mengupdate status todo (toggle completed)
func updateTodoStatus(w http.ResponseWriter, r *http.Request) {
    // Mengambil ID dari parameter URL
    params := mux.Vars(r)
    // Mencari todo dengan ID yang sesuai
    for index, item := range todos {
        if item.ID == params["id"] {
            // Toggle status completed
            todos[index].Completed = !todos[index].Completed
            // Mengirim todo yang diupdate sebagai response
            w.Header().Set("Content-Type", "application/json")
            json.NewEncoder(w).Encode(todos[index])
            return
        }
    }
}

// Handler untuk mengupdate judul todo
func updateTodoTitle(w http.ResponseWriter, r *http.Request) {
    // Mengambil ID dari parameter URL
    params := mux.Vars(r)
    
    // Membuat variabel untuk menerima data baru
    var updatedTodo Todo
    _ = json.NewDecoder(r.Body).Decode(&updatedTodo)
    
    // Mencari todo dengan ID yang sesuai
    for index, item := range todos {
        if item.ID == params["id"] {
            // Update judul todo
            todos[index].Title = updatedTodo.Title
            // Mengirim todo yang diupdate sebagai response
            w.Header().Set("Content-Type", "application/json")
            json.NewEncoder(w).Encode(todos[index])
            return
        }
    }
}

// Handler untuk menghapus todo
func deleteTodo(w http.ResponseWriter, r *http.Request) {
    // Mengambil ID dari parameter URL
    params := mux.Vars(r)
    // Mencari todo dengan ID yang sesuai
    for index, item := range todos {
        if item.ID == params["id"] {
            // Menghapus todo dari slice
            // Ini menggabungkan slice sebelum dan sesudah index yang dihapus
            todos = append(todos[:index], todos[index+1:]...)
            break
        }
    }
    // Mengirim todos yang tersisa sebagai response
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(todos)
}