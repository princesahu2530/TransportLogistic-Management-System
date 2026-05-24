import Icon from './Icon'

function FilterBar({ search, onSearch, filters = [] }) {
  return (
    <div className="filter-bar">
      <label className="search-box">
        <Icon name="search" />
        <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search records" />
      </label>
      {filters.map((filter) => (
        <select key={filter.name} value={filter.value} onChange={(event) => filter.onChange(event.target.value)}>
          <option value="">{filter.label}</option>
          {filter.options.map((option) => (
            <option key={option} value={option}>
              {option.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      ))}
    </div>
  )
}

export default FilterBar
