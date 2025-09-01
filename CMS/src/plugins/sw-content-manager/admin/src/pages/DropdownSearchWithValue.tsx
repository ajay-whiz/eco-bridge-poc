import React, { useState, useEffect, useRef } from "react";
import { Controller } from "react-hook-form";
import { SwLabel,SwTagItems,SwTagItem } from "../style-component/sw-global.style";

interface DropdownSearchProps {
  label: string;
  name: string;
  control: any;
  options: { value: string; label: string }[];
  preSelectedValue:[],
  onNoResultClick: (value: string) => void;
  getAllTagValue: (value: string) => void;
}

const DropdownSearchWithValue: React.FC<DropdownSearchProps> = ({
  label,
  name,
  control,
  options,
  preSelectedValue,
  onNoResultClick,
  getAllTagValue
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredOptions, setFilteredOptions] = useState(options);
  const [selectedOptions, setSelectedOptions] = useState<any>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle search input
  const handleSearch = (query: string, e?:any) => {  
    e.stopPropagation();
    setSearchQuery(query);
    const result = options.filter((option) =>
      option.label.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredOptions(result);
    setIsButtonVisible(query.trim() !== "" && result.length === 0);
  };

  // Handle selection from dropdown
  const handleSelect = (value: string) => { 
    let tempCat = [...selectedOptions]; 
    if(!(tempCat.includes(value))){
      tempCat.push(value);
    }    
    setIsDropdownOpen(false);
    setIsButtonVisible(false);
    setSelectedOptions(tempCat)
    getAllTagValue(selectedOptions)
  };

  const removeTag = (value: string) => {
    let tempCat = [...selectedOptions]; 
    tempCat =  tempCat.filter(selvalue =>selvalue !== value);
    setSelectedOptions(tempCat);
    getAllTagValue(selectedOptions)
  }
  const setInExitTag=()=> {    
    let tempCat = [...selectedOptions]; 
    tempCat.push(searchQuery);
    setSelectedOptions(tempCat);
    getAllTagValue(selectedOptions)
  }

    useEffect(() => {
      getAllTagValue(selectedOptions)
     }, [selectedOptions]);

     useEffect(() => {
      let data:any = []
      if(preSelectedValue?.length){
        for (let index = 0; index < (preSelectedValue).length; index++) {
          data.push(preSelectedValue[index]['page_file_name'])
        }
        setSelectedOptions(data)
      }

     }, [preSelectedValue]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div ref={dropdownRef} style={{ position: "relative", }}>
      <SwLabel>{label}</SwLabel>
      <SwTagItems>
          {selectedOptions.map((data:any) => (
            <SwTagItem><span>{data}</span><span className="iconTag" onClick={() => removeTag(data)}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="12px" height="12px" fill="#212134"><path d="M26.061 23.939a1.503 1.503 0 0 1-2.125 2.125L16 18.125l-7.939 7.936a1.503 1.503 0 1 1-2.125-2.125L13.875 16 5.939 8.061a1.503 1.503 0 1 1 2.125-2.125L16 13.875l7.939-7.94a1.502 1.502 0 1 1 2.125 2.125L18.125 16z"></path></svg></span></SwTagItem>
          ))}
      </SwTagItems>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value , e)}
              onFocus={(e) => setIsDropdownOpen(true)}
              placeholder="Search..."
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ccc",
                fontSize: "12px",
              }}
            />
            {isDropdownOpen && (
              <ul
                style={{
                  position: "absolute",
                  width: "100%",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  background: "#fff",
                  maxHeight: "150px",
                  overflowY: "auto",
                  margin: 0,
                  padding: 0,
                  listStyleType: "none",
                  zIndex: 1000,
                }}
              >
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((option) => (
                    <li
                      key={option.value}
                      onClick={() => {
                        field.onChange(option.value);
                        handleSelect(option.value);
                      }}
                      style={{
                        padding: "5px 10px",
                        cursor: "pointer",
                        borderBottom: "1px solid #eee",
                        fontSize: "12px",
                      }}
                    >
                      {option.label}
                    </li>
                  ))
                ) : (
                  <li style={{ padding: "10px", color: "#999" }}>No results found</li>
                )}
              </ul>
            )}
          </div>
        )}
      />
      {isButtonVisible && (
        <button
          type="button"
          onClick={() => {
            onNoResultClick(searchQuery);
            setSearchQuery("");
            setInExitTag()
          }}
          style={{
            marginTop: "5px",
            padding: "8px",
            border: "none",
            background: "#007bff",
            color: "#fff",
            cursor: "pointer",
            borderRadius: "4px",
          }}
        >
          Add Tag "{searchQuery}" as an option
        </button>
      )}
    </div>
  );
};

export default DropdownSearchWithValue;
