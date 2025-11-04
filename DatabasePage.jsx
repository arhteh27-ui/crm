import React, { useState, useEffect } from 'react'
import { Upload, Database, Eye, Trash2, Filter } from 'lucide-react'
import UploadModal from './UploadModal'
import DatabaseFilterCard from './DatabaseFilterCard'
import DatabaseInfoCard from './DatabaseInfoCard'

const DatabasePage = () => {
  // Демонстрационные данные пользователей
  const mockUsers = [
    { id: 1, name: 'Иванов Иван', avatar: null },
    { id: 2, name: 'Петров Петр', avatar: null },
    { id: 3, name: 'Сидорова Мария', avatar: null },
    { id: 4, name: 'Алексеев Алексей', avatar: null }
  ]

  const [databases, setDatabases] = useState([
    {
      id: 1,
      name: 'Клиенты Q3 2024',
      recordsCount: 1250,
      newRecords: 450,
      processedRecords: 800,
      uploadDate: '2024-09-15T15:30:00',
      creator: 'Иванов Иван',
      columns: ['company_name', 'phone1', 'email1', 'ceo_name']
    },
    {
      id: 2,
      name: 'Поставщики',
      recordsCount: 340,
      newRecords: 120,
      processedRecords: 220,
      uploadDate: '2024-09-10T11:20:00',
      creator: 'Петров Петр',
      columns: ['company_name', 'company_inn', 'address_rest', 'phone1']
    },
    {
      id: 3,
      name: 'Партнеры 2024',
      recordsCount: 89,
      newRecords: 10,
      processedRecords: 79,
      uploadDate: '2024-08-28T09:15:00',
      creator: 'Сидорова Мария',
      columns: ['company_name', 'ceo_name', 'phone1', 'email1', 'address1']
    }
  ])
  
  // Состояния для фильтрации и отображения
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [isFilterCardVisible, setIsFilterCardVisible] = useState(false)
  const [selectedDatabases, setSelectedDatabases] = useState([])
  const [filteredDatabases, setFilteredDatabases] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  
  // Флаги для демонстрации
  const isAdmin = true // В реальном приложении это будет определяться на основе роли пользователя

  const handleDeleteDatabase = (id) => {
    if (window.confirm('Вы уверены, что хотите удалить эту базу данных?')) {
      setDatabases(prev => prev.filter(db => db.id !== id))
    }
  }

  const handleSaveDatabase = (newDatabase) => {
    const database = {
      id: Date.now(),
      ...newDatabase,
      uploadDate: new Date().toISOString(),
      creator: 'Текущий пользователь', // В реальном приложении здесь будет имя текущего пользователя
      newRecords: newDatabase.recordsCount, // Изначально все записи новые
      processedRecords: 0 // Изначально нет обработанных записей
    }
    setDatabases(prev => [...prev, database])
    setIsUploadModalOpen(false)
  }
  
  // Обработка применения фильтров
  const handleApplyFilter = (filters) => {
    setIsLoading(true)
    
    // Имитация загрузки с сервера
    setTimeout(() => {
      setSelectedDatabases(filters.selectedDatabases)
      
      // Применение фильтров (в реальном приложении это будет делаться на сервере)
      let filtered = [...databases]
      
      // Фильтр по ID баз
      if (filters.selectedDatabases.length > 0) {
        filtered = filtered.filter(db => filters.selectedDatabases.includes(db.id))
      }
      
      // Фильтр по названию (поисковый запрос)
      if (filters.searchQuery) {
        filtered = filtered.filter(db => 
          db.name.toLowerCase().includes(filters.searchQuery.toLowerCase())
        )
      }
      
      // Здесь могли бы быть и другие фильтры (по пользователям, статусам)
      // В реальном приложении эти фильтры будут применяться на сервере
      
      setFilteredDatabases(filtered)
      setIsLoading(false)
    }, 800) // Имитация задержки сервера
  }
  
  // При первой загрузке и изменении баз - показываем все базы
  useEffect(() => {
    setFilteredDatabases(databases)
  }, [databases])

  return (
    <div className="main-container">
      <div className="flex justify-between items-center mb-xl">
        <h2 className="text-accent font-heading font-bold text-xl uppercase">
          База данных
        </h2>
        <div className="flex gap-md">
          <button
            onClick={() => setIsFilterCardVisible(!isFilterCardVisible)}
            className="btn btn-outline-secondary btnfx-tilt"
            title={isFilterCardVisible ? 'Скрыть фильтры' : 'Показать фильтры'}
          >
            <Filter className="w-5 h-5" />
            {isFilterCardVisible ? 'Скрыть фильтры' : 'Фильтры'}
          </button>
          <button 
            onClick={() => setIsUploadModalOpen(true)}
            className="btn btn-primary btnfx-shimmer btnfx-glow"
          >
            <Upload className="w-5 h-5" />
            Загрузить базу
          </button>
        </div>
      </div>
      
      {/* Карточка с фильтрами (отображается по кнопке) */}
      {isFilterCardVisible && (
        <DatabaseFilterCard 
          databases={databases}
          users={mockUsers}
          onApplyFilter={handleApplyFilter}
          initialFilters={{
            selectedDatabases: selectedDatabases,
            selectedUsers: [],
            selectedStatuses: [],
            searchQuery: ''
          }}
          isLoading={isLoading}
        />
      )}

      {databases.length === 0 ? (
        <div className="bg-bg-card border border-border-light rounded-xl p-xl text-center">
          <Database className="w-16 h-16 text-text-second mx-auto mb-lg" />
          <h3 className="text-text-main font-heading font-semibold text-lg mb-md">
            Нет загруженных баз данных
          </h3>
          <p className="text-text-second mb-lg">
            Загрузите CSV файл для создания новой базы данных
          </p>
          <button 
            onClick={() => setIsUploadModalOpen(true)}
            className="btn btn-primary btnfx-shimmer"
          >
            <Upload className="w-5 h-5" />
            Загрузить первую базу
          </button>
        </div>
      ) : (
        <div className="grid gap-lg">
          {filteredDatabases.map((database) => (
            <DatabaseInfoCard
              key={database.id}
              database={database}
              onDelete={handleDeleteDatabase}
              isAdmin={isAdmin}
              isCreator={database.creator === 'Текущий пользователь'} // В реальном приложении проверка будет более сложной
            />
          ))}
        </div>
      )}

      {isUploadModalOpen && (
        <UploadModal
          onClose={() => setIsUploadModalOpen(false)}
          onSave={handleSaveDatabase}
        />
      )}
    </div>
  )
}

export default DatabasePage