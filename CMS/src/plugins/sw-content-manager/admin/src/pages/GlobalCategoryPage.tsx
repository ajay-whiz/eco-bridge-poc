import { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import axios from 'axios';
import { API_URLS } from "../../src/helper/apiRoutes";
import Popup from "./CustomPopup";
import { SwFormData, SwFormBox30, SwDataTable70, SwTableBox, SwTable, SwThead, SwTbody, SwTr, SwTh, SwTd, SwFormGroup, SwLabel, SwInput, SwError, SwButtonSubmit, SwDropDown, DropDownItems, DropDownItem, SwButtonGroup, FilterRow, Filter, SearchBox, SwHeading1, SwSelect, SelectLanguage, SwNabItem, SwNabItems, SwNext, SwPagination, SwPaginationLeft, SwPaginationNav, SwPaginationRight, SwPre, SwTablePaginationCustom } from "../style-component/sw-global.style";
import TreeDropdown from "./MultiLevelDropdown";
import moment from 'moment'
import React from "react";
import HeaderPage from "./HeaderPage";
import { CATEGORYMODULESTYPE } from '../enum/moduleTypes'
import { StorageService } from "../helper/storage";
import TablePagination from '@mui/material/TablePagination';


type Category = {
  page_file_name: string
  url_slug: string
  description: string
  id: string
}

export default function CategoryFormPage(this: any) {
  const [isPopupOpen, setPopupOpen] = useState(false);
  const [selectedCategoryList, categoryListing] = useState<any>([]);
  const [isToggleVisible, setToggleVisible] = useState(false);
  const [toggleindex, setToggleindex] = useState();
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectParentId, setParentId] = useState<string>();
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [modulelist, setModuleList] = useState<any>([]);
  const [selectedOption, setSelectedOption] = useState("");
  const [getGlobalId, setGlobalId] = useState<string>();
  const [isEdit, setEdit] = useState<boolean>(false);
  const [getLanguage, setLanguage] = useState<any>('en')


  const {
    reset,
    register,
    handleSubmit,
    getValues,
    setValue,
    control,
    formState: { errors },
  } = useForm<Category>()

  const onSubmit: SubmitHandler<Category> = (data: any) => {
    createNewCategory(data)
  }

  const [filters, setFilters] = useState<any>({
    populate: '*',
    "pagination[page]": "1",
    "pagination[pageSize]": "1000",
  });

  useEffect(() => {
    getModuleList();
    getLanguageFromLocal()
    // getCategoryListing();
    // setPage(0);
  }, [])

  useEffect(() => {
    if(selectedOption){
      getCategoryListing(selectedOption)
    }
  }, [filters])



  const getLanguageFromLocal = () => {
    let getData = StorageService.getStorage('language')
    if (getData) {
      setLanguage(getData)
    }
  }

  const getModuleList = () => {
    const output = Object.entries(CATEGORYMODULESTYPE).map(([key, value]: any) => ({
      label: value?.MODULE_NAME,
      value: value?.MODULE_NAME
    }));
    let firstModule: any = Object.entries(CATEGORYMODULESTYPE)[0]
    if (firstModule[1]) {
      let event = { target: { value: firstModule[1].MODULE_NAME } }
      handleChange(event)
    }
    setModuleList(output)
  }
  const handleChangePage = (event: any, newPage: any) => setPage(newPage);

  const handleChangeRowsPerPage = (event: any) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };


  const getCategoryListing = (value: any) => {
    let selectedApi: any = Object.values(CATEGORYMODULESTYPE).find((e: any) => e?.MODULE_NAME?.toLowerCase() == value?.toLowerCase())
    const queryParams = new URLSearchParams(filters).toString();
    axios.get(API_URLS.BASE_URL + 'api/category-tree' + '?' + queryParams)
      .then(response => {
        if (response['data']?.['data']) {
          response['data']?.['data'].forEach((element:any) => {
            element['children'] = element[selectedApi?.KEY]
            element['children'].forEach((subCat:any) => {
              subCat['children'] = subCat[selectedApi?.KEY]
            });
          });
           categoryListing(response['data']?.['data'])
          // if(selectedApi?.KEY){
          //   buildCategoryTree(response['data']['data'],selectedApi?.KEY)
          // }
          // else{
          //   categoryListing(response['data']['data'])
          // }
        }
      })
      .catch(error => {
        console.error(error);
      });
  };

  const buildCategoryTree = (data: any,key:string = '') => {
    const categoryMap = new Map();
    // Step 1: Create a map of all categories by ID
    data.forEach((item: any) => {
      categoryMap.set(item.id, { ...item, children: [] });
    });
    // Step 2: Build the hierarchy
    const rootCategories: any[] = [];
    data.forEach((item: any) => {
      if ((item[key] || []).length > 0) {
        item[key].forEach((parentCategory: any) => {
          const parent = categoryMap.get(parentCategory.id);
          if (parent) {
            parent.children.push(categoryMap.get(item.id));
          }
        });
      } else {
        // If it has no parent, it is a root category
        rootCategories.push(categoryMap.get(item.id));
      }
    });
    categoryListing(rootCategories)
    return rootCategories;
  }

  const cancel = () => {
    reset();
    setSelectedItems([''])
    setParentId('')
    setEdit(false)
    setGlobalId('')
  }



  // const createNewCategory = (data: any) => {
  //   let selectedApi: any = Object.values(CATEGORYMODULESTYPE).find((e: any) => e?.MODULE_NAME?.toLowerCase() == selectedOption?.toLowerCase())
  //   const language = new URLSearchParams({ language: getLanguage }).toString();
  //   if (selectParentId) {
  //     if (selectParentId != getGlobalId) {
  //       data['category'] = selectParentId
  //     }
  //   }
  //   if (isEdit) {
  //     delete data.id
  //     axios.put(API_URLS.BASE_URL + selectedApi.API_URLS + '/' + getGlobalId + '?' + language, { data })
  //       .then(() => {
  //         getCategoryListing(selectedOption)
  //         cancel()
  //       })
  //       .catch(error => {
  //         console.error(error);
  //       });
  //   }
  //   if (!isEdit) {
  //     if (selectParentId) {
  //       if (selectParentId != data.id) {
  //         data['category'] = selectParentId
  //       }
  //     }
  //     axios.post(API_URLS.BASE_URL + selectedApi.API_URLS + '?' + language, { data })
  //       .then(() => {
  //         getCategoryListing(selectedOption)
  //         cancel()
  //       })
  //       .catch(error => {
  //         console.error(error);
  //       });
  //   }

  // };

  const createNewCategory = (data: any) => {
  let selectedApi: any = Object.values(CATEGORYMODULESTYPE).find(
    (e: any) => e?.MODULE_NAME?.toLowerCase() == selectedOption?.toLowerCase()
  );

  const language = new URLSearchParams({ language: getLanguage }).toString();

  // 🔥 Dynamically choose API path
  let apiPath = "";
  if (selectParentId) {
  //   apiPath = "api/sub-categories";   // if parent category selected
    data["category"] = selectParentId;
  // } else {
  }
  apiPath = "api/categories";       // normal category

  if (isEdit) {
    delete data.id;
    axios
      .put(API_URLS.BASE_URL + apiPath + "/" + getGlobalId + "?" + language, { data })
      .then(() => {
        getCategoryListing(selectedOption);
        cancel();
      })
      .catch((error) => {
        console.error(error);
      });
  } else {
    axios
      .post(API_URLS.BASE_URL + apiPath + "?" + language, { data })
      .then(() => {
        getCategoryListing(selectedOption);
        cancel();
      })
      .catch((error) => {
        console.error(error);
      });
  }
};


  const filter = (searchTerm: any) => {
    setPage(0)
    setRowsPerPage(1000)
   setFilters((prev:any) => ({ 
    ...prev, 
    "pagination[page]":0,
    "pagination[pageSize]":1000,
    "filters[$or][0][page_file_name][$contains]":searchTerm,
    "filters[$or][1][url_slug][$contains]":searchTerm 
  }));
  }

 


  const editCategory = (data: any) => {
    let selectedApi:any = Object.values(CATEGORYMODULESTYPE).find((e:any) => e?.MODULE_NAME?.toLowerCase() == selectedOption?.toLowerCase())
    let { page_file_name, url_slug, documentId, description } = data
    setValue("page_file_name", page_file_name, { shouldValidate: true })
    setValue("url_slug", url_slug, { shouldValidate: true })
    setValue("description", description, { shouldValidate: true })
    if (documentId) {
      setValue("id", url_slug)
      if(selectedApi.KEY && (data[selectedApi.KEY] || []).length){
        setParentId(data[selectedApi.KEY][0]?.documentId)
        setSelectedItems(data[selectedApi.KEY][0]?.page_file_name)
      }
      setGlobalId(data?.documentId)
      setEdit(true)
    }
    setToggleVisible(false)
  };

  const handlePopupData = (data: any) => {
    let selectedApi:any = Object.values(CATEGORYMODULESTYPE).find((e:any) => e?.MODULE_NAME?.toLowerCase() == selectedOption?.toLowerCase())
    axios.delete(API_URLS.BASE_URL + selectedApi.API_URLS + '/' + data?.documentId, data)
      .then(() => {
        getCategoryListing(selectedOption)
      })
      .catch(error => {
        console.error(error);
      });
  };

  const deletePopup = (data: any) => {
    setPopupOpen(data)
    setToggleVisible(false)
  };

  const toggleAction = (index: any) => {
    if (toggleindex == index) {
      setToggleVisible(prev => !prev);
      setToggleindex(index)
    } else {
      setToggleVisible(true);
      setToggleindex(index)
    }
  };

  const handleChange = (event: any) => {
    setSelectedOption(event.target.value);
    getCategoryListing(event.target.value)
    // getTableListing()
  };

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
  const selectStyle = {
    width: "200px",
    padding: "8px",
    fontSize: "16px",
    border: "2px solid #3498db",
    borderRadius: "5px",
    backgroundColor: "white",
    color: "#333",
    cursor: "pointer",
  };

  return (
    /* "handleSubmit" will validate your inputs before invoking "onSubmit" */
    <SwFormData style={{ flexDirection: "column" }}>
      <style>
        {css}
      </style>
      <FilterRow>
        <Filter>
          <label>
            <select style={selectStyle} value={selectedOption} onChange={handleChange}>
              {modulelist.map((option: any, index: any) => (
                <option key={index} value={option?.label}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </Filter>
        <HeaderPage></HeaderPage>
      </FilterRow>
      <FilterRow>
        <Filter>
          <SwHeading1 style={{ padding: "0", margin: "0" }}>Add New Category </SwHeading1>
        </Filter>
        <SearchBox>
          {/* Global Search */}
          <SwInput
            type="text"
            placeholder="Search"
            onChange={(e) => filter(e.target.value)}
          />
        </SearchBox>
      </FilterRow>
      <SwFormData style={{ padding: "0" }}>
        <SwFormBox30>
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* register your input into the hook by invoking the "register" function */}
            <SwFormGroup>
              <SwLabel htmlFor="name">Name</SwLabel>
              <SwInput placeholder="Enter name" {...register("page_file_name", { required: true })} />
              {errors.page_file_name && <SwError>Name is required</SwError>}
            </SwFormGroup>
            {/* include validation with required or other standard HTML validation rules */}
            <SwFormGroup className="form-group">
              <SwLabel htmlFor="slug">Slug</SwLabel>
              <SwInput placeholder="Enter slug" {...register("url_slug", { required: true })} />
              {/* errors will return when field validation fails  */}
              {errors.url_slug && <SwError>Slug is required</SwError>}
            </SwFormGroup>
            <SwFormGroup className="form-group">
              <SwLabel htmlFor="slug">Parent Category</SwLabel>
              <TreeDropdown
                treeData={selectedCategoryList}
                selectedItems={selectedItems}
                onSelect={setSelectedItems}
                onSelectId={setParentId}
                placeholder="Select Category"
              />
            </SwFormGroup>
            {getValues("id") ? (
              <SwButtonGroup><SwButtonSubmit type="submit">Update</SwButtonSubmit><SwButtonSubmit type="button" onClick={() => cancel()} className="sw-btn-outline" >Cancel</SwButtonSubmit></SwButtonGroup>
            ) : (
              <SwButtonSubmit type="submit">Add Category </SwButtonSubmit>
            )}
          </form>
        </SwFormBox30>
        <SwDataTable70>
          <SwTableBox>
            <SwTable>
              <SwThead>
                <SwTr>
                  <SwTh>Name</SwTh>
                  <SwTh>Slug</SwTh>
                  <SwTh>Updated date</SwTh>
                  <SwTh>Publish date</SwTh>
                  {/* <SwTh>Description</SwTh> */}
                  <SwTh>Action</SwTh>
                </SwTr>
              </SwThead>
              <SwTbody>
                {selectedCategoryList?.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)?.map((row: any, index: any) => {
                  return (
                    <>
                      {
                        table({ row, index, isToggleVisible, toggleindex, toggleAction, editCategory, deletePopup })
                      }
                    </>
                  );
                })}
              </SwTbody>
              
              <Popup parentData={isPopupOpen} sendDataToParent={handlePopupData} isOpen={isPopupOpen ? true : false} onClose={() => setPopupOpen(false)}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="24px" height="24px" fill="#d02b20"><path d="M16 3a13 13 0 1 0 13 13A13.013 13.013 0 0 0 16 3m-1 7a1 1 0 0 1 2 0v7a1 1 0 0 1-2 0zm1 13a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3"></path></svg>
                <p>Are you sure you want to delete this category?</p>
              </Popup>
            </SwTable>
            <SwTablePaginationCustom>
              <TablePagination
                  rowsPerPageOptions={[5, 10, 20, 50, 100]}
                  component="div"
                  count={selectedCategoryList.length}
                  page={page}
                  onPageChange={handleChangePage}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </SwTablePaginationCustom>
          </SwTableBox>
        </SwDataTable70>
      </SwFormData>
    </SwFormData>
  )

}
const table = (data: any) => {
  let { row, index, isToggleVisible, toggleindex, toggleAction, editCategory, deletePopup, isChild } = data
  return (
    <>
      <SwTr key={row.id}>
        <SwTd>
          <span> {isChild ?? isChild} {row?.page_file_name}</span>
        </SwTd>
        <SwTd>
          <span> {row?.url_slug}</span>
        </SwTd>
        <SwTd>
          <span> {moment(row?.createdAt).format('dddd, MMMM D, YYYY [at] h:mm A')}</span>
        </SwTd>
        <SwTd>
          <span> {moment(row?.publishedAt).local().format('dddd, MMMM D, YYYY [at] h:mm A')}</span>
        </SwTd>
        <SwTd>
          <SwDropDown className="swDropDown">
            <span><svg xmlns="http://www.w3.org/2000/svg" onClick={() => toggleAction(row.id)} viewBox="0 0 32 32" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M18 16a2 2 0 1 1-4 0 2 2 0 0 1 4 0M7.5 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4m17 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4"></path></svg></span>
            {isToggleVisible && toggleindex == row.id && (
              <DropDownItems className="DropDownItems">
                <DropDownItem className="DropDownItem" onClick={() => editCategory(row)}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="currentColor" className="sc-kYfZys iqqyPA"><path d="m28.414 9.171-5.585-5.586a2 2 0 0 0-2.829 0L4.586 19A1.98 1.98 0 0 0 4 20.414V26a2 2 0 0 0 2 2h5.586A1.98 1.98 0 0 0 13 27.414L28.414 12a2 2 0 0 0 0-2.829M24 13.585 18.414 8l3-3L27 10.585z"></path></svg>
                  <span>Edit</span>
                </DropDownItem>
                <DropDownItem className="DropDownItem delete" onClick={() => deletePopup(row)}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" fill="currentColor" className="sc-kChYAb kxRLdK"><path d="M27 6h-5V5a3 3 0 0 0-3-3h-6a3 3 0 0 0-3 3v1H5a1 1 0 0 0 0 2h1v18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8h1a1 1 0 1 0 0-2M14 21a1 1 0 0 1-2 0v-8a1 1 0 0 1 2 0zm6 0a1 1 0 0 1-2 0v-8a1 1 0 0 1 2 0zm0-15h-8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1z"></path></svg>
                  <span>Delete</span>
                </DropDownItem>
              </DropDownItems>
            )}

          </SwDropDown>
        </SwTd>
      </SwTr>
      {data && (row?.children || []).length > 0 && row?.children?.map((child: any) => {
        return (
          table({ row: child, index, isToggleVisible, toggleindex, toggleAction, editCategory, deletePopup, isChild: isChild ? isChild + ' — ' : ' — ' })
        )
      })}
    </>
  )

}