import React, { useState, useRef } from 'react'
import { Upload, X, Trash2, Save, FileText } from 'lucide-react'
import Papa from 'papaparse'

const COLUMN_OPTIONS = [
  'company_name',
  'company_inn', 
  'address_rest',
  'ceo_name',
  'ceo_inn',
  'authorized_capital',
  'main_activity',
  'source_url',
  'phone1',
  'phone2', 
  'phone3',
  'snils1',
  'snils2',
  'email1',
  'email2',
  'passport1',
  'passport2',
  'passport3',
  'personality1',
  'personality2',
  'address1',
  'address2', 
  'address3',
  'birthday'
]

const UploadModal = ({ onClose, onSave }) => {
  const [step, setStep] = useState(1) // 1 - upload, 2 - preview/mapping
  const [csvData, setCsvData] = useState([])
  const [headers, setHeaders] = useState([])
  const [columnMappings, setColumnMappings] = useState({})
  const [databaseName, setDatabaseName] = useState('')
  const [fileName, setFileName] = useState('')
  const [hiddenColumns, setHiddenColumns] = useState(new Set())
  const fileInputRef = useRef(null)

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (!file) return

    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Пожалуйста, выберите CSV файл')
      return
    }

    setFileName(file.name)

    Papa.parse(file, {
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          const headers = results.data[0]
          const dataRows = results.data.slice(1).filter(row => 
            row.some(cell => cell && cell.trim() !== '')
          )
          
          setHeaders(headers)
          setCsvData(dataRows)
          
          // Инициализируем маппинг колонок
          const initialMappings = {}
          headers.forEach((header, index) => {
            initialMappings[index] = ''
          })
          setColumnMappings(initialMappings)
          
          setStep(2)
        }
      },
      header: false,
      skipEmptyLines: true,
      error: (error) => {
        console.error('Ошибка парсинга CSV:', error)
        alert('Ошибка при чтении файла CSV')
      }
    })
  }

  const handleColumnMappingChange = (columnIndex, value) => {
    setColumnMappings(prev => ({
      ...prev,
      [columnIndex]: value
    }))
  }

  const handleRemoveColumn = (columnIndex) => {
    setHiddenColumns(prev => new Set(prev.add(columnIndex)))
  }

  const handleSave = () => {
    if (!databaseName.trim()) {
      alert('Пожалуйста, введите название базы данных')
      return
    }

    // Фильтруем только видимые колонки с маппингом
    const mappedColumns = Object.entries(columnMappings)
      .filter(([index, value]) => !hiddenColumns.has(parseInt(index)) && value !== '')
      .map(([_, value]) => value)

    if (mappedColumns.length === 0) {
      alert('Пожалуйста, выберите хотя бы одну колонку')
      return
    }

    // Обрабатываем данные, исключая скрытые колонки
    const processedData = csvData.map(row => {
      const processedRow = {}
      Object.entries(columnMappings).forEach(([originalIndex, mappedName]) => {
        const index = parseInt(originalIndex)
        if (mappedName && !hiddenColumns.has(index) && row[index] !== undefined) {
          processedRow[mappedName] = row[index]
        }
      })
      return processedRow
    }).filter(row => Object.keys(row).length > 0) // Убираем пустые строки

    onSave({
      name: databaseName,
      data: processedData,
      recordsCount: processedData.length,
      columns: mappedColumns
    })
  }

  const getPreviewData = () => {
    return csvData.slice(0, 13) // Показываем первые 20 строк для предпросмотра
  }

  const getVisibleHeaders = () => {
    return headers.filter((_, index) => !hiddenColumns.has(index))
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '95vw', width: '95vw', maxHeight: '95vh', height: '80vh', display: 'flex', flexDirection: 'column' }}>
        <div className="flex justify-between items-center mb-lg">
          <h3 className="text-text-main font-heading font-bold text-lg">
            {step === 1 ? 'Загрузка CSV файла' : 'Настройка базы данных'}
          </h3>
          <button 
            onClick={onClose}
            className="btn-icon btn-close btnfx-tilt"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 1 ? (
          <div className="text-center">
            <div 
              className="border-2 border-dashed border-border-light rounded-xl p-xl mb-lg cursor-pointer hover:border-accent transition-base"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-16 h-16 text-text-second mx-auto mb-lg" />
              <h4 className="text-text-main font-heading font-semibold text-lg mb-md">
                Выберите CSV файл
              </h4>
              <p className="text-text-second mb-lg">
                Нажмите здесь или перетащите файл для загрузки
              </p>
              <div className="btn btn-primary btnfx-shimmer">
                <FileText className="w-5 h-5" />
                Выбрать файл
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {/* Информация о файле и название базы */}
            <div className="flex-shrink-0 mb-lg">
              <div className="bg-bg-light rounded-lg p-md mb-md">
                <p className="text-text-second text-sm">
                  <span className="font-semibold">Файл:</span> {fileName} | 
                  <span className="font-semibold"> Записей:</span> {csvData.length} | 
                  <span className="font-semibold"> Колонок:</span> {getVisibleHeaders().length} из {headers.length}
                </p>
              </div>
              
              <div className="input-group">
                <label className="block text-text-second font-medium mb-sm">
                  Название базы данных *
                </label>
                <input
                  type="text"
                  value={databaseName}
                  onChange={(e) => setDatabaseName(e.target.value)}
                  placeholder="Введите название базы данных"
                  className="input-field max-w-md"
                />
              </div>
            </div>

            {/* Основная таблица предпросмотра */}
            <div className="flex-1 flex flex-col">
              <h4 className="text-text-main font-heading font-semibold text-md mb-md">
                Предпросмотр данных и настройка колонок
              </h4>
              <div className="flex-1 bg-bg border border-border-light rounded-lg overflow-hidden flex flex-col">
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-bg-light sticky top-0 z-10">
                      <tr>
                        {headers.map((header, index) => {
                          if (hiddenColumns.has(index)) return null
                          return (
                            <th key={index} className="px-md py-sm text-left border-r border-border-light min-w-[200px]">
                              <div className="space-y-sm">
                                {/* Название исходной колонки и кнопка удаления */}
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-text-second font-normal truncate" title={header}>
                                    {header}
                                  </span>
                                  <button
                                    onClick={() => handleRemoveColumn(index)}
                                    className="ml-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded p-1 transition-colors flex-shrink-0"
                                    title="Удалить колонку"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                                
                                {/* Выпадающий список */}
                                <select
                                  value={columnMappings[index] || ''}
                                  onChange={(e) => handleColumnMappingChange(index, e.target.value)}
                                  className="w-full text-xs border border-border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent bg-bg text-text-main"
                                >
                                  <option value="">Выберите поле</option>
                                  {COLUMN_OPTIONS.map(option => (
                                    <option key={option} value={option}>
                                      {option.replace(/_/g, ' ')}
                                    </option>
                                  ))}
                                </select>
                                
                                {/* Показать выбранное поле */}
                                {columnMappings[index] && (
                                  <div className="text-xs text-accent font-semibold truncate">
                                    → {columnMappings[index]}
                                  </div>
                                )}
                              </div>
                            </th>
                          )
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {getPreviewData().map((row, rowIndex) => (
                        <tr key={rowIndex} className={`border-t border-border ${rowIndex % 2 === 0 ? 'bg-bg-card' : 'bg-bg-light'}`}>
                          {headers.map((_, colIndex) => {
                            if (hiddenColumns.has(colIndex)) return null
                            return (
                              <td key={colIndex} className="px-md py-sm text-text-main border-r border-border-light max-w-[200px]">
                                <div className="truncate" title={row[colIndex] || '-'}>
                                  {row[colIndex] || '-'}
                                </div>
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Подвал таблицы с информацией */}
                <div className="flex-shrink-0 bg-bg-light px-md py-sm border-t border-border-light">
                  <p className="text-text-second text-xs">
                    Показано {Math.min(15, csvData.length)} из {csvData.length} записей
                  </p>
                </div>
              </div>
            </div>

            {/* Кнопки действий */}
            <div className="flex-shrink-0 flex gap-md justify-end mt-lg pt-md border-t border-border-light">
              <button
                onClick={onClose}
                className="btn btn-outline-secondary btnfx-tilt"
              >
                Отменить
              </button>
              <button
                onClick={handleSave}
                className="btn btn-primary btnfx-shimmer btnfx-glow"
              >
                <Save className="w-5 h-5" />
                Сохранить базу
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UploadModal