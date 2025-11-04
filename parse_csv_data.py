#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Скрипт для структурированного парсинга данных из CSV файла
Анализирует колонки: vehicles, social, relatives
"""

import csv
import re
from typing import Dict, List, Any
from dataclasses import dataclass, field
import json


@dataclass
class Vehicle:
    """Структура данных для транспортного средства"""
    plate: str = ""  # Номерной знак
    vin: str = ""    # VIN номер
    make: str = ""   # Марка
    model: str = ""  # Модель
    sts: str = ""    # СТС
    pts: str = ""    # ПТС
    zone_id: str = ""
    sources: List[str] = field(default_factory=list)
    raw_data: str = ""


@dataclass
class SocialProfile:
    """Структура данных для социального профиля"""
    platform: str = ""    # Платформа (vk, facebook, telegram и т.д.)
    id: str = ""          # ID пользователя
    name: str = ""        # Имя
    url: str = ""         # URL профиля
    date: str = ""        # Дата регистрации
    sources: List[str] = field(default_factory=list)
    raw_data: str = ""


@dataclass
class Relative:
    """Структура данных для связанного лица"""
    fio: str = ""                      # ФИО
    birthdates: List[str] = field(default_factory=list)  # Даты рождения
    phones: List[str] = field(default_factory=list)      # Телефоны
    emails: List[str] = field(default_factory=list)      # Email
    addresses: List[str] = field(default_factory=list)   # Адреса
    sources: List[str] = field(default_factory=list)     # Источники данных
    raw_data: str = ""


def parse_vehicles(vehicles_text: str) -> List[Vehicle]:
    """
    Парсинг информации о транспортных средствах
    
    Формат: plate=X123XX77|vin=ABC123|make=BMW|model=X5|sources=source1;source2
    """
    if not vehicles_text or vehicles_text.strip() == "":
        return []
    
    vehicles = []
    
    # Разделяем по точке с запятой (разные записи о ТС)
    vehicle_entries = vehicles_text.split('; ')
    
    for entry in vehicle_entries:
        if not entry.strip():
            continue
            
        vehicle = Vehicle(raw_data=entry)
        
        # Парсим каждый параметр
        params = entry.split('|')
        for param in params:
            if '=' in param:
                key, value = param.split('=', 1)
                key = key.strip()
                value = value.strip()
                
                if key == 'plate':
                    vehicle.plate = value
                elif key == 'vin':
                    vehicle.vin = value
                elif key == 'make':
                    vehicle.make = value
                elif key == 'model':
                    vehicle.model = value
                elif key == 'sts':
                    vehicle.sts = value
                elif key == 'pts':
                    vehicle.pts = value
                elif key == 'zone_id':
                    vehicle.zone_id = value
                elif key == 'sources':
                    vehicle.sources = [s.strip() for s in value.split(';')]
        
        # Добавляем только если есть хоть какая-то информация
        if vehicle.plate or vehicle.vin or vehicle.make:
            vehicles.append(vehicle)
    
    return vehicles


def parse_social(social_text: str) -> List[SocialProfile]:
    """
    Парсинг информации о социальных профилях
    
    Формат: platform=vk|id=123456|name=Иван Иванов|sources=vk_2012
    """
    if not social_text or social_text.strip() == "":
        return []
    
    profiles = []
    
    # Разделяем по точке с запятой (разные профили)
    profile_entries = social_text.split('; ')
    
    for entry in profile_entries:
        if not entry.strip():
            continue
            
        profile = SocialProfile(raw_data=entry)
        
        # Парсим каждый параметр
        params = entry.split('|')
        for param in params:
            if '=' in param:
                key, value = param.split('=', 1)
                key = key.strip()
                value = value.strip()
                
                if key == 'platform':
                    profile.platform = value
                elif key == 'id':
                    profile.id = value
                elif key == 'name':
                    profile.name = value
                elif key == 'url':
                    profile.url = value
                elif key == 'date':
                    profile.date = value
                elif key == 'sources':
                    profile.sources = [s.strip() for s in value.split(';')]
        
        # Добавляем только если есть платформа
        if profile.platform:
            profiles.append(profile)
    
    return profiles


def parse_relatives(relatives_text: str) -> List[Relative]:
    """
    Парсинг информации о связанных лицах
    
    Формат: fio=Иванов Иван|birthdates=01.01.1980,02.01.1980|phones=79001234567|emails=ivan@mail.ru|sources=source1
    """
    if not relatives_text or relatives_text.strip() == "":
        return []
    
    relatives = []
    
    # Разделяем по точке с запятой (разные персоны)
    relative_entries = relatives_text.split('; ')
    
    for entry in relative_entries:
        if not entry.strip():
            continue
            
        relative = Relative(raw_data=entry)
        
        # Парсим каждый параметр
        params = entry.split('|')
        for param in params:
            if '=' in param:
                key, value = param.split('=', 1)
                key = key.strip()
                value = value.strip()
                
                if key == 'fio':
                    relative.fio = value
                elif key == 'birthdates':
                    relative.birthdates = [d.strip() for d in value.split(',')]
                elif key == 'phones':
                    relative.phones = [p.strip() for p in value.split(',')]
                elif key == 'emails':
                    relative.emails = [e.strip() for e in value.split(',')]
                elif key == 'addresses':
                    relative.addresses = [a.strip() for a in value.split(',')]
                elif key == 'sources':
                    relative.sources = [s.strip() for s in value.split(';')]
        
        # Добавляем только если есть ФИО
        if relative.fio:
            relatives.append(relative)
    
    return relatives


def format_vehicle(vehicle: Vehicle, index: int = 0) -> str:
    """Форматирование информации о ТС для вывода"""
    lines = [f"\n  🚗 Транспорт #{index + 1}:"]
    
    if vehicle.plate:
        lines.append(f"     Гос. номер: {vehicle.plate}")
    if vehicle.make:
        lines.append(f"     Марка: {vehicle.make}")
    if vehicle.model:
        lines.append(f"     Модель: {vehicle.model}")
    if vehicle.vin:
        lines.append(f"     VIN: {vehicle.vin}")
    if vehicle.sts:
        lines.append(f"     СТС: {vehicle.sts}")
    if vehicle.pts:
        lines.append(f"     ПТС: {vehicle.pts}")
    if vehicle.sources:
        lines.append(f"     Источники: {', '.join(vehicle.sources)}")
    
    return '\n'.join(lines)


def format_social_profile(profile: SocialProfile, index: int = 0) -> str:
    """Форматирование информации о соц. профиле для вывода"""
    platform_icons = {
        'vk': '🔵 VK',
        'facebook': '📘 Facebook',
        'telegram': '✈️ Telegram',
        'instagram': '📷 Instagram',
        'ok': '🟠 OK',
    }
    
    platform_name = platform_icons.get(profile.platform, f"🌐 {profile.platform}")
    
    lines = [f"\n  {platform_name}:"]
    
    if profile.id:
        lines.append(f"     ID: {profile.id}")
    if profile.name:
        lines.append(f"     Имя: {profile.name}")
    if profile.url:
        lines.append(f"     URL: {profile.url}")
    if profile.date:
        lines.append(f"     Дата: {profile.date}")
    if profile.sources:
        lines.append(f"     Источники: {', '.join(profile.sources)}")
    
    return '\n'.join(lines)


def format_relative(relative: Relative, index: int = 0) -> str:
    """Форматирование информации о связанном лице для вывода"""
    lines = [f"\n  👤 Связь #{index + 1}: {relative.fio}"]
    
    if relative.birthdates:
        lines.append(f"     Дата рождения: {', '.join(relative.birthdates)}")
    if relative.phones:
        lines.append(f"     Телефоны: {', '.join(relative.phones)}")
    if relative.emails:
        lines.append(f"     Email: {', '.join(relative.emails)}")
    if relative.addresses:
        # Показываем только первый адрес если их много
        addr_display = relative.addresses[0] if len(relative.addresses) == 1 else f"{relative.addresses[0]} (+{len(relative.addresses)-1} адресов)"
        lines.append(f"     Адрес: {addr_display}")
    if relative.sources:
        lines.append(f"     Источники: {', '.join(relative.sources[:3])}{'...' if len(relative.sources) > 3 else ''}")
    
    return '\n'.join(lines)


def analyze_csv(file_path: str, max_records: int = 10):
    """
    Анализ CSV файла и вывод структурированной информации
    
    Args:
        file_path: Путь к CSV файлу
        max_records: Максимальное количество записей для обработки
    """
    print(f"\n{'='*80}")
    print(f"📊 АНАЛИЗ CSV ФАЙЛА: {file_path}")
    print(f"{'='*80}\n")
    
    total_records = 0
    records_with_vehicles = 0
    records_with_social = 0
    records_with_relatives = 0
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            
            for idx, row in enumerate(reader):
                if idx >= max_records:
                    break
                
                total_records += 1
                ceo_name = row.get('ceo_name', 'Неизвестно')
                company_name = row.get('company_name', 'Неизвестно')
                
                # Парсим данные
                vehicles = parse_vehicles(row.get('vehicles', ''))
                social_profiles = parse_social(row.get('social', ''))
                relatives = parse_relatives(row.get('relatives', ''))
                
                # Считаем статистику
                if vehicles:
                    records_with_vehicles += 1
                if social_profiles:
                    records_with_social += 1
                if relatives:
                    records_with_relatives += 1
                
                # Выводим только если есть данные хотя бы в одной категории
                if vehicles or social_profiles or relatives:
                    print(f"\n{'─'*80}")
                    print(f"📌 ЗАПИСЬ #{idx + 1}")
                    print(f"   ФИО: {ceo_name}")
                    print(f"   Компания: {company_name}")
                    print(f"{'─'*80}")
                    
                    # Выводим транспорт
                    if vehicles:
                        print(f"\n🚗 ТРАНСПОРТНЫЕ СРЕДСТВА ({len(vehicles)}):")
                        for v_idx, vehicle in enumerate(vehicles):
                            print(format_vehicle(vehicle, v_idx))
                    
                    # Выводим социальные сети
                    if social_profiles:
                        print(f"\n📱 СОЦИАЛЬНЫЕ СЕТИ ({len(social_profiles)}):")
                        for s_idx, profile in enumerate(social_profiles):
                            print(format_social_profile(profile, s_idx))
                    
                    # Выводим связи
                    if relatives:
                        print(f"\n👥 СВЯЗАННЫЕ ЛИЦА ({len(relatives)}):")
                        for r_idx, relative in enumerate(relatives):
                            print(format_relative(relative, r_idx))
                    
                    print()  # Пустая строка между записями
    
    except FileNotFoundError:
        print(f"❌ Ошибка: Файл {file_path} не найден!")
        return
    except Exception as e:
        print(f"❌ Ошибка при обработке: {e}")
        return
    
    # Статистика
    print(f"\n{'='*80}")
    print(f"📈 СТАТИСТИКА")
    print(f"{'='*80}")
    print(f"  Всего обработано записей: {total_records}")
    print(f"  Записей с транспортом: {records_with_vehicles} ({records_with_vehicles/total_records*100:.1f}%)")
    print(f"  Записей с соц. сетями: {records_with_social} ({records_with_social/total_records*100:.1f}%)")
    print(f"  Записей со связями: {records_with_relatives} ({records_with_relatives/total_records*100:.1f}%)")
    print(f"{'='*80}\n")


def export_to_json(file_path: str, output_path: str, max_records: int = None):
    """
    Экспорт данных в JSON формат
    
    Args:
        file_path: Путь к CSV файлу
        output_path: Путь для сохранения JSON
        max_records: Максимальное количество записей (None = все)
    """
    results = []
    
    with open(file_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        
        for idx, row in enumerate(reader):
            if max_records and idx >= max_records:
                break
            
            vehicles = parse_vehicles(row.get('vehicles', ''))
            social_profiles = parse_social(row.get('social', ''))
            relatives = parse_relatives(row.get('relatives', ''))
            
            # Пропускаем записи без данных
            if not (vehicles or social_profiles or relatives):
                continue
            
            record = {
                'ceo_name': row.get('ceo_name', ''),
                'company_name': row.get('company_name', ''),
                'vehicles': [
                    {
                        'plate': v.plate,
                        'vin': v.vin,
                        'make': v.make,
                        'model': v.model,
                        'sts': v.sts,
                        'pts': v.pts,
                        'sources': v.sources
                    } for v in vehicles
                ],
                'social': [
                    {
                        'platform': s.platform,
                        'id': s.id,
                        'name': s.name,
                        'url': s.url,
                        'date': s.date,
                        'sources': s.sources
                    } for s in social_profiles
                ],
                'relatives': [
                    {
                        'fio': r.fio,
                        'birthdates': r.birthdates,
                        'phones': r.phones,
                        'emails': r.emails,
                        'addresses': r.addresses,
                        'sources': r.sources
                    } for r in relatives
                ]
            }
            
            results.append(record)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    
    print(f"✅ Экспортировано {len(results)} записей в {output_path}")


if __name__ == '__main__':
    # Путь к CSV файлу
    csv_file = r'C:\Users\user\Desktop\my crm\v1\report2_depsearch.csv'
    
    # Анализ и вывод первых 20 записей
    analyze_csv(csv_file, max_records=20)
    
    # Опционально: экспорт в JSON
    # export_to_json(csv_file, 'parsed_data.json', max_records=100)
