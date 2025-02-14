// =============== IMPORT SECTION ===============
import { useState, useEffect } from 'react'
// Import icons dari lucide-react
import { 
    Plus,       // Icon tambah
    Trash2,     // Icon hapus
    CheckCircle, // Icon centang (completed)
    Circle,     // Icon lingkaran (not completed)
    Edit2,      // Icon edit
    X,          // Icon cancel
    Check,      // Icon save
    Calendar,   // Icon kalender
    Clock       // Icon jam
} from 'lucide-react'

function App() {
    // =============== STATE MANAGEMENT ===============
    const [todos, setTodos] = useState([])           // State untuk menyimpan semua todos
    const [newTodo, setNewTodo] = useState('')       // State untuk input todo baru
    const [editingId, setEditingId] = useState(null) // State untuk track todo yang sedang diedit
    const [editText, setEditText] = useState('')     // State untuk menyimpan teks yang sedang diedit
    const [filter, setFilter] = useState('all')      // State untuk filter ('all', 'active', 'completed')

    // =============== EFFECT HOOKS ===============
    // Fetch todos saat pertama kali komponen dimount
    useEffect(() => {
        fetchTodos()
    }, [])

    // =============== API FUNCTIONS ===============
    
    // Fungsi untuk mengambil semua todos dari backend
    const fetchTodos = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/todos')
            const data = await response.json()
            setTodos(data)
        } catch (error) {
            console.error('Error fetching todos:', error)
        }
    }

    // Fungsi untuk menambah todo baru
    const addTodo = async (e) => {
        e.preventDefault()
        if (!newTodo.trim()) return // Cek apakah input kosong

        try {
            const response = await fetch('http://localhost:8080/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: newTodo,
                    completed: false,
                }),
            })
            const data = await response.json()
            setTodos([...todos, data]) // Tambahkan todo baru ke state
            setNewTodo('') // Reset input field
        } catch (error) {
            console.error('Error adding todo:', error)
        }
    }

    // =============== EDIT FUNCTIONS ===============
    
    // Fungsi untuk memulai editing todo
    const startEditing = (todo) => {
        setEditingId(todo.id)
        setEditText(todo.title)
    }

    // Fungsi untuk membatalkan editing
    const cancelEditing = () => {
        setEditingId(null)
        setEditText('')
    }

    // Fungsi untuk menyimpan hasil edit
    const saveEdit = async (id) => {
        if (!editText.trim()) return // Cek apakah input kosong

        try {
            const response = await fetch(`http://localhost:8080/api/todos/${id}/edit`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: editText
                }),
            })
            const updatedTodo = await response.json()
            // Update todo yang diedit dalam state
            setTodos(todos.map(todo => 
                todo.id === id ? updatedTodo : todo
            ))
            setEditingId(null)
            setEditText('')
        } catch (error) {
            console.error('Error updating todo:', error)
        }
    }

    // =============== TODO MANAGEMENT FUNCTIONS ===============
    
    // Fungsi untuk toggle status todo (complete/incomplete)
    const toggleTodo = async (id) => {
        try {
            const response = await fetch(`http://localhost:8080/api/todos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
            })
            const updatedTodo = await response.json()
            setTodos(todos.map(todo => 
                todo.id === id ? updatedTodo : todo
            ))
        } catch (error) {
            console.error('Error toggling todo:', error)
        }
    }

    // Fungsi untuk menghapus todo
    const deleteTodo = async (id) => {
        try {
            await fetch(`http://localhost:8080/api/todos/${id}`, {
                method: 'DELETE',
            })
            setTodos(todos.filter(todo => todo.id !== id))
        } catch (error) {
            console.error('Error deleting todo:', error)
        }
    }

    // =============== UTILITY FUNCTIONS ===============
    
    // Fungsi untuk filter todos berdasarkan status
    const filteredTodos = todos.filter(todo => {
        if (filter === 'active') return !todo.completed
        if (filter === 'completed') return todo.completed
        return true // 'all' filter
    })

    // Fungsi untuk format tanggal
    const formatDate = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    // Fungsi untuk format waktu
    const formatTime = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // =============== RENDER UI ===============
    return (
        // Container utama dengan background gradient
        <div className="min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 py-12 px-4">
            <div className="max-w-2xl mx-auto">
                {/* ===== HEADER CARD ===== */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <h1 className="text-3xl font-bold text-gray-800 text-center mb-2">Todo List</h1>
                    <p className="text-gray-600 text-center mb-6">Organize your tasks efficiently</p>
                    
                    {/* Form untuk menambah todo */}
                    <form onSubmit={addTodo} className="flex gap-2">
                        <input
                            type="text"
                            value={newTodo}
                            onChange={(e) => setNewTodo(e.target.value)}
                            className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="What needs to be done?"
                        />
                        <button
                            type="submit"
                            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </form>
                </div>

                {/* ===== FILTER BUTTONS ===== */}
                <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
                    <div className="flex justify-center gap-4">
                        {['all', 'active', 'completed'].map((filterType) => (
                            <button
                                key={filterType}
                                onClick={() => setFilter(filterType)}
                                className={`px-4 py-2 rounded-md transition-colors duration-200 ${
                                    filter === filterType 
                                        ? 'bg-blue-500 text-white' 
                                        : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ===== TODOS LIST ===== */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="divide-y divide-gray-100">
                        {/* Map dan render setiap todo */}
                        {filteredTodos.map((todo) => (
                            <div
                                key={todo.id}
                                className="p-4 hover:bg-gray-50 transition-colors duration-150"
                            >
                                {/* Todo item content */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 flex-1">
                                        {/* Toggle button */}
                                        <button
                                            onClick={() => toggleTodo(todo.id)}
                                            className={`transition-colors duration-200 ${
                                                todo.completed 
                                                    ? 'text-green-500 hover:text-green-600' 
                                                    : 'text-gray-400 hover:text-gray-500'
                                            }`}
                                        >
                                            {todo.completed ? (
                                                <CheckCircle className="w-6 h-6" />
                                            ) : (
                                                <Circle className="w-6 h-6" />
                                            )}
                                        </button>
                                        
                                        {/* Todo title (edit mode atau display mode) */}
                                        {editingId === todo.id ? (
                                            <input
                                                type="text"
                                                value={editText}
                                                onChange={(e) => setEditText(e.target.value)}
                                                className="flex-1 px-3 py-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <span
                                                className={`flex-1 text-gray-800 ${
                                                    todo.completed ? 'line-through text-gray-400' : ''
                                                }`}
                                            >
                                                {todo.title}
                                            </span>
                                        )}
                                    </div>
                                    
                                    {/* Action buttons */}
                                    <div className="flex items-center gap-3">
                                        {editingId === todo.id ? (
                                            // Edit mode buttons
                                            <>
                                                <button
                                                    onClick={() => saveEdit(todo.id)}
                                                    className="text-green-500 hover:text-green-600 transition-colors duration-200"
                                                >
                                                    <Check className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={cancelEditing}
                                                    className="text-gray-500 hover:text-gray-600 transition-colors duration-200"
                                                >
                                                    <X className="w-5 h-5" />
                                                </button>
                                            </>
                                        ) : (
                                            // Normal mode buttons
                                            <>
                                                <button
                                                    onClick={() => startEditing(todo)}
                                                    className="text-blue-500 hover:text-blue-600 transition-colors duration-200"
                                                >
                                                    <Edit2 className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => deleteTodo(todo.id)}
                                                    className="text-red-500 hover:text-red-600 transition-colors duration-200"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Timestamp */}
                                <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        <span>{formatDate(todo.created_at)}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        <span>{formatTime(todo.created_at)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Empty state message */}
                        {filteredTodos.length === 0 && (
                            <div className="p-8 text-center text-gray-500">
                                No todos found. {filter !== 'all' && 'Try changing the filter.'}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default App