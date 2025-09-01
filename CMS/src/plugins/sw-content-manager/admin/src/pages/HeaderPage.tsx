import { useEffect, useState } from "react";
import { StorageService } from "../../src/helper/storage";
import { Filter, FilterRow, SearchBox, SwFormData, SwSelect } from "../style-component/sw-global.style";

export default function HeaderPage() {
  const [getLanguage, setLanguage] = useState<any>(null)

  useEffect(() => {
    getLanguageFromLocal()
  }, [])

  const getLanguageFromLocal = () => {
    let getData = StorageService.getStorage('language')
    if(getData){
      setLanguage(getData)
    }
  }

  const setSelectedOption = (value:string) =>{
    StorageService.saveStorage('language',value)
    setLanguage(value)
  }
  
  const css = `
  .react-dropdown-tree-select input{
    border: none;
    border-radius: 4px;
    color: #32324d;
    font-weight: 400;
    font-size: 1.4rem;
    line-height: 2rem;
    display: block;
    width: 100%;
    padding: 6px 16px;
    border: 1px solid #dcdce4;
    background: #fff;
  }
.swDropDown .DropDownItems .DropDownItem svg{
  margin-right: 8px;
}
.swDropDown .DropDownItems .DropDownItem.delete{
    color:#d02b20;
}
.swDropDown .DropDownItems .DropDownItem.delete:hover{
  background: #fcecea;
}
.swDropDown .DropDownItems .DropDownItem.delete svg{
    color:#d02b20;
}
.checkbox-item { display: none; }
  `

  return (
    /* "handleSubmit" will validate your inputs before invoking "onSubmit" */
    <SwFormData style={{flexDirection: "column"}}>
      <style>
        {css}
      </style>
      <FilterRow>
        <Filter>
            
        </Filter>
        <SearchBox>
          <SwSelect value={getLanguage} onChange={(e:any) => setSelectedOption(e.target.value)}>
            <option value="en">English (en)</option>
            <option value="zh">Chinese (zh)</option>
          </SwSelect>
        </SearchBox>
      </FilterRow>
    </SwFormData>
  )
}
  