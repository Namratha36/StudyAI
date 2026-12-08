
function FilterTabs({ activeFilter, onFilterChange }) {
    const filters = [
        "All",
        "Pending",
        "In-Progress",
        "Completed"
    ];

    return (
        <div className="filter-tabs">
            {filters.map((filter) => (
                <button
                    key={filter}
                    type="button"
                    className={activeFilter === filter ? "active" : ""}
                    onClick={() => onFilterChange(filter)}
                >
                    {filter}
                </button>
            ))}
        </div>
    );
}

export default FilterTabs;
