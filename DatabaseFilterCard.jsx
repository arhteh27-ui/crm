import React, { useState, useEffect } from 'react'
import { Filter, ChevronDown, ChevronUp, Check, User, Users, Database, AlertCircle, Tag, Save, RefreshCw } from 'lucide-react'

// Статусы контактов
const CONTACT_STATUSES = [
  { id: 'new', name: 'Новый', color: 'bg-gray-500' },
  { id: 'bth_stat1', name: 'Статус 1', color: 'bg-blue-500' },
  { id: 'bth_stat2', name: 'Статус 2', color: 'bg-green-500' },
  { id: 'bth_stat3', name: 'Статус 3', color: 'bg-yellow-500' },
  { id: 'bth_stat4', name: 'Статус 4', color: 'bg-orange-500' },
  { id: 'bth_stat5', name: 'Статус 5', color: 'bg-red-500' },
  { id: 'bth_stat_callbeck', name: 'Обратный звонок', color: 'bg-purple-500' },
  { id: 'bth_stat_send', name: 'Отправлено', color: 'bg-indigo-500' },
  { id: 'bth_call_done', name: 'Звонок выполнен', color: 'bg-cyan-500' }
]

/**
 * Компонент карточки с фильтрами для баз данных
 */
const DatabaseFilterCard = ({ 
  databases, 
  users, 
  onApplyFilter, 
  initialFilters = {},
  isLoading = false
}) => {
  // Состояние фильтров
  const [filters, setFilters] = useState({
    selectedDatabases: initialFilters.selectedDatabases || [],
    selectedUsers: initialFilters.selectedUsers || [],
    selectedStatuses: initialFilters.selectedStatuses || [],
    searchQuery: initialFilters.searchQuery || ''
  })

  // Состояние выпадающих списков
  const [dropdowns, setDropdowns] = useState({
    databases: false,
    users: false,
    statuses: false
  })

  // Обработчики для выпадающих списков
  const toggleDropdown = (name) => {
    setDropdowns(prev => ({
      ...prev,
      [name]: !prev[name]
    }))
  }

  // Закрыть все выпадающие списки при клике вне компонента
  useEffect(() => {
    const handleClickOutside = () => {
      setDropdowns({
        databases: false,
        users: false,
        statuses: false
      })
    }

    document.addEventListener('click', handleClickOutside)
    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [])

  // Обработчики выбора элементов
  const handleToggleItem = (collection, itemId) => {
    setFilters(prev => {
      const currentSelection = prev[collection]
      const isSelected = currentSelection.includes(itemId)
      
      return {
        ...prev,
        [collection]: isSelected
          ? currentSelection.filter(id => id !== itemId)
          : [...currentSelection, itemId]
      }
    })
  }

  // Выбрать/снять выбор со всех элементов
  const handleToggleAll = (collection, allItems) => {
    setFilters(prev => {
      const allIds = allItems.map(item => item.id)
      const isAllSelected = allIds.length === prev[collection].length
      
      return {
        ...prev,
        [collection]: isAllSelected ? [] : allIds
      }
    })
  }

  // Поиск по названию базы
  const handleSearch = (e) => {
    setFilters(prev => ({
      ...prev,
      searchQuery: e.target.value
    }))
  }

  // Применить фильтры
  const handleApplyFilter = (e) => {
    e.stopPropagation()
    onApplyFilter(filters)
  }

  // Сбросить фильтры
  const handleResetFilter = (e) => {
    e.stopPropagation()
    const resetFilters = {
      selectedDatabases: [],
      selectedUsers: [],
      selectedStatuses: [],
      searchQuery: ''
    }
    setFilters(resetFilters)
    onApplyFilter(resetFilters)
  }

  // Отфильтрованные базы данных по поисковому запросу
  const filteredDatabases = databases.filter(db => 
    db.name.toLowerCase().includes(filters.searchQuery.toLowerCase())
  )

  // Функция для получения текста выбранных элементов
  const getSelectedText = (collection, items, itemsName) => {
    const selected = filters[collection]
    
    if (selected.length === 0) {
      return `Выберите ${itemsName}`
    } else if (selected.length === items.length) {
      return `Выбраны все ${itemsName}`
    } else {
      return `Выбрано: ${selected.length}`
    }
  }

  return (
    <div className="bg-bg-card border border-border-light rounded-xl p-lg mb-xl" onClick={e => e.stopPropagation()}>
      <div className="flex items-center gap-md mb-lg">
        <Filter className="w-5 h-5 text-accent" />
        <h3 className="text-text-main font-heading font-semibold text-md">
          Фильтр баз данных
        </h3>
      </div>

      <div className="grid gap-lg">
        {/* Поиск по названию */}
        <div className="input-group">
          <label className="flex items-center gap-sm text-text-second font-medium mb-sm">
            <Database className="w-4 h-4" />
            Поиск по названию базы
          </label>
          <input
            type="text"
            value={filters.searchQuery}
            onChange={handleSearch}
            placeholder="Введите название..."
            className="input-field"
          />
        </div>

        {/* Выбор баз данных */}
        <div className="relative">
          <label className="flex items-center gap-sm text-text-second font-medium mb-sm">
            <Database className="w-4 h-4" />
            Базы данных
          </label>
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleDropdown('databases')
            }}
            className="w-full flex justify-between items-center p-md border border-border-light rounded-lg bg-bg transition-base hover:border-accent"
          >
            <span className="text-text-main">
              {getSelectedText('selectedDatabases', databases, 'базы')}
            </span>
            {dropdowns.databases ? (
              <ChevronUp className="w-5 h-5 text-text-second" />
            ) : (
              <ChevronDown className="w-5 h-5 text-text-second" />
            )}
          </button>

          {dropdowns.databases && (
            <div className="absolute z-20 mt-xs w-full bg-bg-card border border-border-light rounded-lg shadow-lg">
              {/* Выбрать все */}
              <div className="p-md border-b border-border-light">
                <button 
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggleAll('selectedDatabases', filteredDatabases)
                  }}
                  className="flex items-center gap-sm text-text-second hover:text-accent transition-base w-full"
                >
                  <div className={`w-5 h-5 border rounded flex items-center justify-center ${
                    filters.selectedDatabases.length === filteredDatabases.length && filteredDatabases.length > 0
                      ? "bg-accent border-accent" 
                      : "border-border"
                  }`}>
                    {filters.selectedDatabases.length === filteredDatabases.length && filteredDatabases.length > 0 && (
                      <Check className="w-4 h-4 text-bg" />
                    )}
                  </div>
                  <span>
                    {filters.selectedDatabases.length === filteredDatabases.length && filteredDatabases.length > 0
                      ? "Снять все" 
                      : "Выбрать все"
                    }
                  </span>
                </button>
              </div>

              {/* Список баз данных */}
              <div className="max-h-64 overflow-y-auto">
                {filteredDatabases.length > 0 ? (
                  filteredDatabases.map(db => {
                    const isSelected = filters.selectedDatabases.includes(db.id)
                    
                    return (
                      <div 
                        key={db.id}
                        className={`p-md border-b border-border-light last:border-none hover:bg-bg-light transition-base cursor-pointer ${
                          isSelected ? "bg-bg-light" : ""
                        }`}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleItem('selectedDatabases', db.id)
                        }}
                      >
                        <div className="flex items-center gap-sm">
                          <div className={`w-5 h-5 border rounded flex items-center justify-center ${
                            isSelected ? "bg-accent border-accent" : "border-border"
                          }`}>
                            {isSelected && <Check className="w-4 h-4 text-bg" />}
                          </div>
                          <div>
                            <div className="text-text-main font-medium">{db.name}</div>
                            <div className="text-text-second text-xs">
                              {db.recordsCount} записей • {new Date(db.uploadDate).toLocaleDateString('ru-RU')}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="p-md text-center text-text-second">
                    Базы данных не найдены
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Выбор пользователей */}
        <div className="relative">
          <label className="flex items-center gap-sm text-text-second font-medium mb-sm">
            <Users className="w-4 h-4" />
            Пользователи
          </label>
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleDropdown('users')
            }}
            className="w-full flex justify-between items-center p-md border border-border-light rounded-lg bg-bg transition-base hover:border-accent"
          >
            <span className="text-text-main">
              {getSelectedText('selectedUsers', users, 'пользователи')}
            </span>
            {dropdowns.users ? (
              <ChevronUp className="w-5 h-5 text-text-second" />
            ) : (
              <ChevronDown className="w-5 h-5 text-text-second" />
            )}
          </button>

          {dropdowns.users && (
            <div className="absolute z-20 mt-xs w-full bg-bg-card border border-border-light rounded-lg shadow-lg">
              {/* Выбрать все */}
              <div className="p-md border-b border-border-light">
                <button 
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggleAll('selectedUsers', users)
                  }}
                  className="flex items-center gap-sm text-text-second hover:text-accent transition-base w-full"
                >
                  <div className={`w-5 h-5 border rounded flex items-center justify-center ${
                    filters.selectedUsers.length === users.length && users.length > 0
                      ? "bg-accent border-accent" 
                      : "border-border"
                  }`}>
                    {filters.selectedUsers.length === users.length && users.length > 0 && (
                      <Check className="w-4 h-4 text-bg" />
                    )}
                  </div>
                  <span>
                    {filters.selectedUsers.length === users.length && users.length > 0
                      ? "Снять все" 
                      : "Выбрать все"
                    }
                  </span>
                </button>
              </div>

              {/* Список пользователей */}
              <div className="max-h-64 overflow-y-auto">
                {users.length > 0 ? (
                  users.map(user => {
                    const isSelected = filters.selectedUsers.includes(user.id)
                    
                    return (
                      <div 
                        key={user.id}
                        className={`p-md border-b border-border-light last:border-none hover:bg-bg-light transition-base cursor-pointer ${
                          isSelected ? "bg-bg-light" : ""
                        }`}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleToggleItem('selectedUsers', user.id)
                        }}
                      >
                        <div className="flex items-center gap-sm">
                          <div className={`w-5 h-5 border rounded flex items-center justify-center ${
                            isSelected ? "bg-accent border-accent" : "border-border"
                          }`}>
                            {isSelected && <Check className="w-4 h-4 text-bg" />}
                          </div>
                          <div className="flex items-center gap-sm">
                            {user.avatar ? (
                              <img 
                                src={user.avatar} 
                                alt={user.name} 
                                className="w-6 h-6 rounded-full"
                              />
                            ) : (
                              <User className="w-6 h-6 text-text-second" />
                            )}
                            <div className="text-text-main">{user.name}</div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="p-md text-center text-text-second">
                    Пользователи не найдены
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Выбор статусов */}
        <div className="relative">
          <label className="flex items-center gap-sm text-text-second font-medium mb-sm">
            <Tag className="w-4 h-4" />
            Статус контактов
          </label>
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleDropdown('statuses')
            }}
            className="w-full flex justify-between items-center p-md border border-border-light rounded-lg bg-bg transition-base hover:border-accent"
          >
            <span className="text-text-main">
              {getSelectedText('selectedStatuses', CONTACT_STATUSES, 'статусы')}
            </span>
            {dropdowns.statuses ? (
              <ChevronUp className="w-5 h-5 text-text-second" />
            ) : (
              <ChevronDown className="w-5 h-5 text-text-second" />
            )}
          </button>

          {dropdowns.statuses && (
            <div className="absolute z-20 mt-xs w-full bg-bg-card border border-border-light rounded-lg shadow-lg">
              {/* Выбрать все */}
              <div className="p-md border-b border-border-light">
                <button 
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggleAll('selectedStatuses', CONTACT_STATUSES)
                  }}
                  className="flex items-center gap-sm text-text-second hover:text-accent transition-base w-full"
                >
                  <div className={`w-5 h-5 border rounded flex items-center justify-center ${
                    filters.selectedStatuses.length === CONTACT_STATUSES.length
                      ? "bg-accent border-accent" 
                      : "border-border"
                  }`}>
                    {filters.selectedStatuses.length === CONTACT_STATUSES.length && (
                      <Check className="w-4 h-4 text-bg" />
                    )}
                  </div>
                  <span>
                    {filters.selectedStatuses.length === CONTACT_STATUSES.length
                      ? "Снять все" 
                      : "Выбрать все"
                    }
                  </span>
                </button>
              </div>

              {/* Список статусов */}
              <div className="max-h-64 overflow-y-auto">
                {CONTACT_STATUSES.map(status => {
                  const isSelected = filters.selectedStatuses.includes(status.id)
                  
                  return (
                    <div 
                      key={status.id}
                      className={`p-md border-b border-border-light last:border-none hover:bg-bg-light transition-base cursor-pointer ${
                        isSelected ? "bg-bg-light" : ""
                      }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleToggleItem('selectedStatuses', status.id)
                      }}
                    >
                      <div className="flex items-center gap-sm">
                        <div className={`w-5 h-5 border rounded flex items-center justify-center ${
                          isSelected ? "bg-accent border-accent" : "border-border"
                        }`}>
                          {isSelected && <Check className="w-4 h-4 text-bg" />}
                        </div>
                        <div className="flex items-center gap-sm">
                          <span className={`w-3 h-3 rounded-full ${status.color}`}></span>
                          <div className="text-text-main">{status.name}</div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Кнопки действий */}
        <div className="flex flex-wrap gap-md justify-between mt-lg pt-md border-t border-border-light">
          <button
            onClick={handleResetFilter}
            className="btn btn-outline-secondary btnfx-tilt"
            disabled={isLoading}
          >
            <RefreshCw className="w-5 h-5" />
            Сбросить фильтр
          </button>
          <button
            onClick={handleApplyFilter}
            className="btn btn-primary btnfx-shimmer"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                Применение...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Применить фильтр
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DatabaseFilterCard