
import { useEffect, useState } from "react";

function SearchBar({ onSearch }) {
    const [searchInput, setSearchInput] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            onSearch(searchInput);
        }, 300);

        return () => {
            clearTimeout(timer);
        };
    }, [searchInput, onSearch]);

    return (
        <div className="search-bar">
            <input
                type="text"
                placeholder="Search tasks by title or subject..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
            />
        </div>
    );
}

export default SearchBar;
