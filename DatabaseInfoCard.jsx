import React from 'react'
import { Database, Calendar, User, Clock, AlertCircle, CheckCircle, XCircle, Trash2 } from 'lucide-react'

/**
 * Компонент карточки с подробной информацией о базе данных
 */
const DatabaseInfoCard = ({ 
  database, 
  onDelete,
  isAdmin = false, 
  isCreator = false,
  isLoading = false 
}) => {
  const canManage = isAdmin || isCreator

  // Форматирование даты и времени
  const formatDateTime = (dateString) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString('ru-RU'),
      time: date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    }
  }

  const { date, time } = formatDateTime(database.uploadDate)

  // Обработчик удаления базы
  const handleDelete = () => {
    if (window.confirm(`Вы уверены, что хотите удалить базу "${database.name}"?`)) {
      onDelete(database.id)
    }
  }

  // Расчет процента обработанных контактов
  const processedPercentage = Math.round(
    (database.processedRecords / database.recordsCount) * 100
  ) || 0

  return (
    <div className="bg-bg-card border border-border-light rounded-xl p-lg hover:bg-bg-light transition-base">
      {/* Заголовок и информация о базе */}
      <div className="flex justify-between items-start mb-md">
        <div>
          <div className="flex items-center gap-sm mb-sm">
            <Database className="w-5 h-5 text-accent" />
            <h3 className="text-text-main font-heading font-semibold text-lg">
              {database.name}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-sm text-text-second text-sm mb-md">
            <div className="flex items-center gap-sm">
              <Calendar className="w-4 h-4" />
              <span>Загружено: {date}</span>
            </div>
            <div className="flex items-center gap-sm">
              <Clock className="w-4 h-4" />
              <span>Время: {time}</span>
            </div>
            {database.creator && (
              <div className="flex items-center gap-sm">
                <User className="w-4 h-4" />
                <span>Создатель: {database.creator}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Кнопка удаления (только для админа или создателя) */}
        {canManage && (
          <button 
            onClick={handleDelete}
            disabled={isLoading}
            className="btn-icon btn-delete btnfx-tilt"
            title="Удалить базу"
          >
            {isLoading ? (
              <div className="animate-spin w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full"></div>
            ) : (
              <Trash2 className="w-5 h-5" />
            )}
          </button>
        )}
      </div>

      {/* Статистика по контактам */}
      <div className="border-t border-border-light pt-md">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md mb-md">
          {/* Всего контактов */}
          <div className="bg-bg p-md rounded-lg border border-border flex items-center justify-between">
            <div>
              <div className="text-xs text-text-second">Всего контактов</div>
              <div className="text-lg font-semibold text-text-main">{database.recordsCount}</div>
            </div>
            <Database className="w-8 h-8 text-text-second opacity-70" />
          </div>
          
          {/* Новых контактов */}
          <div className="bg-bg p-md rounded-lg border border-border flex items-center justify-between">
            <div>
              <div className="text-xs text-text-second">Новых контактов</div>
              <div className="text-lg font-semibold text-blue-400">{database.newRecords || 0}</div>
            </div>
            <AlertCircle className="w-8 h-8 text-blue-400 opacity-70" />
          </div>
          
          {/* Обработанных контактов */}
          <div className="bg-bg p-md rounded-lg border border-border flex items-center justify-between">
            <div>
              <div className="text-xs text-text-second">Обработано контактов</div>
              <div className="text-lg font-semibold text-green-500">{database.processedRecords || 0}</div>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500 opacity-70" />
          </div>
        </div>

        {/* Прогресс обработки */}
        <div className="mb-md">
          <div className="flex justify-between items-center mb-xs">
            <span className="text-xs text-text-second">Прогресс обработки</span>
            <span className="text-xs font-semibold text-text-main">{processedPercentage}%</span>
          </div>
          <div className="w-full bg-bg rounded-full h-2.5 overflow-hidden">
            <div 
              className="bg-accent h-full rounded-full transition-all duration-500"
              style={{ width: `${processedPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Детали колонок */}
        <div>
          <p className="text-text-second text-sm mb-sm font-medium">Колонки:</p>
          <div className="flex flex-wrap gap-xs">
            {database.columns && database.columns.map((column, index) => (
              <span 
                key={index}
                className="bg-bg text-text-main px-sm py-xs rounded-md text-xs font-medium border border-border"
              >
                {column}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DatabaseInfoCard