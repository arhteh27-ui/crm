import React from 'react';
import { FaRegCopy, FaPhone, FaUser, FaBook } from 'react-icons/fa';

const ClientDataPage = () => {
  const clientData = {
    companyName: 'Общество с ограниченной ответственностью ""Автомир-Трейд""',
    companyInn: '7730569353',
    authorizedCapital: '120 010 000 руб.',
    addressRest: '107497г Москваул Иркутская, 5/6 / стр 1, 26.02.2014',
    sourceUrl: 'ссылка',
    mainActivity: 'Торговля розничная легковыми автомобилями и легкими автотранспортными средствами в специализированных магазинах — 45.11.2',
    ceoName: 'Григорьев Владимир Алексеевич',
    sauronBirthday: '20.04.1974',
    ceoInn: '772649128000',
    phones: ['79037763485', '79037763485', '79037763485'],
    snils: ['07396502589', '07396502589'],
    emails: ['Vova@avtomir.ru', 'Office.ceo@x5.ru'],
    passports: ['4504093798', '4504093798', '4504093798'],
    addresses: [
      'РОССИЯ, Г.МОСКВА, УЛ.СЕВЕРНОЕ ЧЕРТАНОВО, Д.2 КОРП.202, ΚΒ.254',
      '107497 МУНИЦИПАЛЬНЫЙ ОКРУГ ГОЛЬЯНОВО УЛ ИРКУТСКАЯ Д. 5/6 ЭТАЖ 2 ПОМЕЩ. 203',
      '143900 Г. БАЛАШИХА МКР 1 МАЯ Д.14',
    ],
  };

  const DataRow = ({ label, value, hasCopy = false, source }) => (
    <div className="grid grid-cols-[200px_1fr_auto] items-start gap-x-md py-0.5">
      <span className="text-text-second text-right font-heading font-bold">{label}</span>
      <div className="flex flex-col">
        <span className="text-text-main text-left font-bold">{value}</span>
        {source && <SourceTags source={source} className="mt-1" />}
      </div>
      {hasCopy && (
        <button className="btn-icon">
          <FaRegCopy className="w-3 h-3" />
        </button>
      )}
    </div>
  );

  const GridItem = ({ label, value, source }) => (
    <div className="grid grid-cols-[200px_1fr_auto] items-start gap-x-md py-0.5">
      <span className="text-text-second text-right font-heading font-bold">{label}</span>
      <div className="flex flex-col">
        <span className="text-text-main text-left font-bold">{value}</span>
        {source && <SourceTags source={source} className="mt-1" />}
      </div>
      <button className="btn-icon">
        <FaRegCopy />
      </button>
    </div>
  );

  const TopInfoItem = ({ label, value, source }) => (
    // use grid for predictable alignment instead of fixed ml; keeps tags aligned under value
    <div className="grid grid-cols-[150px_1fr] items-start gap-x-md py-1">
      <span className="text-text-second text-sm font-heading font-bold text-right">{label}</span>
      <div>
        <p className="text-text-main font-bold">{value}</p>
        {source && <SourceTags source={source} className="mt-1" />}
      </div>
    </div>
  );

  // Рендер небольших чипов/тегов-источников под значением
  const SourceTags = ({ source, className = '' }) => {
    if (!source) return null
    const tags = Array.isArray(source) ? source : String(source).split(',').map(s => s.trim()).filter(Boolean)

    // more compact appearance: smaller padding, tighter gap, single-line chips where possible
    return (
      <div className={`mt-1 ${className} flex flex-wrap gap-0.5 items-center`}>
        {tags.map((t, i) => (
          <span
            key={i}
            className="text-[10px] text-text-second bg-[var(--color-bg-light)] px-1 py-0.5 rounded-full border border-border-light whitespace-nowrap font-heading"
            title={t}
          >
            {t}
          </span>
        ))}
      </div>
    )
  }

  return (
    <div className="main-container">
      <div className="bg-bg-card text-text-main p-xl font-body rounded-xl shadow-card border border-border-light">
        <h1 className="text-xl text-center mb-sm font-heading uppercase">{clientData.companyName}</h1>

        <div className="grid grid-cols-2 gap-x-lg gap-y-xs mb-xs border-b border-border-light pb-xs">
          <TopInfoItem label="ИНН компании:" value={clientData.companyInn} />
          <TopInfoItem label="Уставный капитал:" value={clientData.authorizedCapital} />
          <TopInfoItem label="Адрес:" value={clientData.addressRest} />
          <div className="flex items-baseline mt-2">
            <span className="text-text-second text-sm w-[150px] flex-shrink-0 font-heading font-bold text-right">Источник:</span>
            <a href="#" className="text-text-main ml-md font-bold">ссылка</a>
          </div>
          <div className="col-span-2 mt-2">
            <TopInfoItem label="Основная деятельность:" value={clientData.mainActivity} />
          </div>
        </div>

        <div className="mb-md">
          <h2 className="flex items-center border-b-2 border-border pb-0 mb-0 text-lg mt-2">
            <FaUser className="mr-sm" /> ДАННЫЕ КЛИЕНТА
          </h2>
          <div className="grid grid-cols-1 border-b border-border-light -space-y-3">
            <DataRow label="ФИО руководителя:" value={clientData.ceoName} hasCopy source={["egrul", "linkedin_scrape"]} />
            <DataRow label="Дата рождения:" value={clientData.sauronBirthday} hasCopy source={["passport_db", "egrul"]} />
            <DataRow label="ИНН руководителя:" value={clientData.ceoInn} hasCopy source={["fns", "nalogrf2023"]} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-lg border-b border-border-light">
            <div className="-space-y-3 py-0">
              <GridItem label="Телефон 1:" value={clientData.phones[0]} source={["numbuster_2018_2019", "telegram_parsing_1"]} />
              <GridItem label="СНИЛС 1:" value={clientData.snils[0]} source={["pfr", "personal_db"]} />
              <GridItem label="Email 1:" value={clientData.emails[0]} source={["open_data", "company_site"]} />
              <GridItem label="Паспорт 1:" value={clientData.passports[0]} source={["mvd", "passport_db"]} />
            </div>
            <div className="-space-y-3 py-0">
              <GridItem label="Телефон 2:" value={clientData.phones[1]} source={["numbuster_2018_2019", "telegram_parsing_1"]} />
              <GridItem label="СНИЛС 2:" value={clientData.snils[1]} source={["pfr"]} />
              <GridItem label="Email 2:" value={clientData.emails[1]} source={["open_data"]} />
              <GridItem label="Паспорт 2:" value={clientData.passports[1]} source={["mvd", "passport_db"]} />
            </div>
            <div className="-space-y-3 py-0">
              <GridItem label="Телефон 3:" value={clientData.phones[2]} source={["numbuster_2018_2019"]} />
              <GridItem label="Паспорт 3:" value={clientData.passports[2]} source={["mvd"]} />
            </div>
          </div>
          <div className="py-0 -space-y-3 border-b border-border-light">
            {clientData.addresses.map((address, index) => (
              <GridItem key={index} label={`Адрес ${index + 2}:`} value={address} source={["egrul", "address_register"]} />
            ))}
          </div>
        </div>

        <div className="border-b border-border-light py-0 mb-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-lg">
            {clientData.phones.map((phone, index) => (
              <div className="grid grid-cols-[120px_1fr_auto] items-start gap-x-md py-0.5">
                <span className="text-text-second text-right font-heading font-bold">{`Телефон ${index + 1}:`}</span>
                <div className="flex flex-col">
                  <span className="text-text-main text-left font-bold">{phone}</span>
                  <SourceTags source={["numbuster_2018_2019", "telegram_parsing_1"]} className="mt-1" />
                </div>
                <div className="flex items-center">
                  <a href={`tel:${phone}`} className="px-2 py-1 text-sm bg-[var(--color-bg-light)] text-white rounded-lg inline-flex items-center mr-sm btnfx-tilt"><FaPhone className="mr-1" /> Набрать</a>
                  <button className="btn-icon bg-[var(--color-bg-light)] btnfx-shadow-shift"><FaRegCopy className="w-3 h-3" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="flex items-center mb-0 text-lg"><FaBook className="mr-sm" /> БЛОКНОТ</h2>
          <textarea
            className="input-field"
            placeholder="Ваши заметки по клиенту здесь..."
            rows="3"
          ></textarea>
        </div>
      </div>
    </div>
  );
};

export default ClientDataPage;
