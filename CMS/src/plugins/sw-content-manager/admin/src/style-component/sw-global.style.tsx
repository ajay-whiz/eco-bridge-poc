import styled, { css } from 'styled-components'; 

export const MainDiv = styled.div`
    display: grid;
  grid-template-columns: auto 1fr;
`
export const navBar = styled.div`
    width: 20rem;
    background: #f6f6f9;
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;
    border-right: 1px solid #dcdce4;
    z-index: 1;
`
export const SwFormData = styled.div`
    display: flex;padding: 20px 20px;gap:10px 20px;flex-wrap:wrap;
`
export const SwFormBoxFull = styled.div`
    width: 100%;    
    box-shadow: 0px 1px 4px rgba(33, 33, 52, 0.1);
    background: #fff;
    border-radius: 10px;
    padding: 20px;
`
export const SwFormBox30 = styled.div`
    width: 25%;    
    box-shadow: 0px 1px 4px rgba(33, 33, 52, 0.1);
    background: #fff;
    border-radius: 10px;
    padding: 20px;
`
export const SwDataTable70 = styled.div`
    flex: 0 0 73%;
    max-width: 73%;
    box-shadow: 0px 1px 4px rgba(33, 33, 52, 0.1);
    background: #fff;
    border-radius: 10px;
    padding: 20px;
}
`
export const SwDataTableFull = styled.div`
    flex: 0 0 100%;
    box-shadow: 0px 1px 4px rgba(33, 33, 52, 0.1);
    background: #fff;
    border-radius: 10px;
    padding: 20px;
}
`
export const SwTableBox = styled.div`
    width: 100%;
    max-width: 100%;
    overflow: auto;
}
`
export const SwTable = styled.table`
    width: 100%;
}
`
export const SwThead = styled.thead`  
}
`
export const SwTbody = styled.tbody`
}
`
export const SwTr = styled.tr`
    border-bottom: 1px solid #eaeaef;
}
`
export const SwTh = styled.th`
    font-weight: 600;
    font-size: 1.1rem;
    line-height: 1.45;
    text-transform: uppercase;
    color: #666687;
    padding: 15px;
    text-align: left;
}
`
export const SwTd = styled.td`
    padding: 15px;
    font-size: 1.4rem;
    line-height: 1.43;
    text-overflow: ellipsis;
    color: #32324d;
}
`


export const SwFormGroup = styled.div`
    margin-bottom: 10px;
`
export const SwLabel = styled.label`
    font-size: 1.2rem;
    line-height: 1.33;
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #32324d;
    font-weight: 600;
    margin-bottom: 5px;
`
export const SwInput = styled.input`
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
`
export const SwTextarea = styled.textarea`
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
`
export const SwSelect = styled.select`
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
`
export const SwError = styled.span`
    color: #b32d2e;
    display: block;
    font-size: 14px;
    margin-top: 4px;
`
export const SwButtonSubmit = styled.button`
    border: 1px solid #4945ff;
    background-color: #4945ff;
    color: #fff;
    font-weight:500;
    width: auto;
    padding: 6px 15px;
    margin: 12px 0;
    cursor: pointer;
    border-radius: 4px;
    font-size: 12px;
    &:disabled{
        border: 1px solid #dcdce4;
        background: #eaeaef;
        color: #666687;
        cursor: default;
    }
    &.sw-btn-outline{
        background: #f6f6f9;
        color: #32324d;
    }
`
export const SwButtonGroup = styled.div`
    display: flex;
    flex-wrap: wrap;
    column-gap: 10px;
    justify-content: space-between;
`

export const SwRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    column-gap: 20px;
`
export const SwCol2 = styled.div`
    flex: 0 0 calc(50% - 10px);
    max-width: calc(50% - 10px);
`
export const SwCol3 = styled.div`
    flex: 0 0 calc(33.33% - 14px);
    max-width: calc(33.33% - 14px);
`

export const SliderBefore = css`
  &:before {
    position: absolute;
    content: "";
    height: 26px;
    width: 26px;
    left: 4px;
    bottom: 4px;
    background-color: white;
    -webkit-transition: .4s;
    transition: .4s;
  }
`
export const SwSwitchInputChecked = css`
  &:checked + SwSlider {
    background-color: #2196F3;
  }
  &:focus + SwSlider {
    box-shadow: 0 0 1px #2196F3;
  }
`
export const SwSwitch = styled.label`
  position: relative;
  display: inline-block;
  width: 60px;
  height: 34px;
`
export const SwSwitchInput = styled.input`
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    -webkit-transition: .4s;
    transition: .4s;
    ${SwSwitchInputChecked}
`

export const SwSlider = styled.span`
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    -webkit-transition: .4s;
    transition: .4s;
    ${SliderBefore}
`
export const ContactGroupBox = styled.div`
    margin-bottom: 15px;
    border: 1px solid #ddd;
    padding: 10px;
    border-radius: 5px;
    position: relative;
`
export const Heading4 = styled.h4`
    font-weight: 600;
    font-size: 14px;
    line-height: 1.22;
    color: currentcolor;
    border-bottom: 1px solid #ddd;
    margin-bottom: 15px;
    padding-bottom: 10px;
`
export const RemovedButton = styled.button`
    position: absolute;
    top: 50%;
    right: 2px;
    background: #ffffff;
    width: 25px;
    height: 25px;
    border-radius: 50%;
    font-size: 20px;
    line-height: 4px;
    padding: 1px;
    cursor: pointer;
    border: 1px solid #ddd;
    text-align: center;
    z-index: 9;
    transform: translate(0px, -50%);
`
export const PlusdButton = styled.button`
    position: absolute;
    top: -10px;
    right: 4px;
    background: #ffffff;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    font-size: 20px;
    line-height: 4px;
    padding: 1px;
    cursor: pointer;
    border: 1px solid #ddd;
    text-align: center;
    z-index: 9;
`
export const CollapseButton = styled.button`
    position: absolute;
    top: -10px;
    left: 4px;
    background: #ffffff;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    font-size: 20px;
    line-height: 4px;
    padding: 1px;
    cursor: pointer;
    border: 1px solid #ddd;
    text-align: center;
    z-index: 9;
    transition: allease-in-out 0.3s;
    &.active{
        transform: rotate(180deg);
    }
`
export const SwDropDown = styled.div`
    position: relative;
`
export const DropDownItems = styled.ul`
    padding: 4px;
    margin: 0 4px;
    background: #ffffff;
    border-radius: 4px;
    border-style: solid;
    border-width: 1px;
    border-color: #eaeaef;
    box-shadow: 0px 1px 4px rgba(33, 33, 52, 0.1);
    overflow: auto;
    min-width: 150px;
    position: absolute;
    z-index: 999;
    right: 0;
`
export const DropDownItem = styled.li`
    width: 100%;
    border-radius: 4px;
    padding: 8px 16px;
    font-size: 1.4rem;
    line-height: 1.43;
    color: currentcolor;
    display: flex;
    align-items: center;
    cursor: pointer;
    &:hover{
        background: #f6f6f9;
    }
`
export const FilterRow = styled.div`
    display: flex;
    justify-content: space-between;
    width: 100%;
    align-items: center;
`
export const SelectLanguage = styled.div`
    display: flex;
    justify-content: space-between;
    width: 100%;
    align-items: center;
`
export const Filter = styled.div`
    display: flex;
    gap: 10px;
`
export const SearchBox = styled.div`

`
export const Departments = styled.div`

`

export const FilterButton = styled.button`
    padding: 6px 15px;
    font-size: 1.2rem;
    line-height: 1.43;
    color: currentcolor;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    &.active{
        color: #8312d1;
        border-bottom: 2px solid #8312d1;
    }
`
// sidebar

export const SwMenuItems = styled.ul`
    margin-top: 20px;
`
export const SwSidebar = styled.nav`
    width: 22rem;
    background: #fff;
    position: sticky;
    top: 0;
    height: 100vh;
    overflow-y: auto;
    border-right: 1px solid #dcdce4;
    z-index: 1;
    padding: 20px 0px;
    ${SwMenuItems}>li{
        font-size: 1.6rem;
        line-height: 1.43;
        color: #000;
        margin-bottom: 15px;
        position: relative;
    }
    ${SwMenuItems}>li>a{
        border-bottom: 1px solid #ddd;
        padding: 6px 10px;
        text-decoration: none;
        display:block;
        font-size:15px;
        width: 100%;
        }
    ${SwMenuItems} li a{
        font-size: 1.4rem;
        line-height: 1.43;
        color: currentcolor;
        text-decoration: none;
    }
    ${SwMenuItems}>li>ul{padding-left: 0px;margin-top: 4px;display:none;}
    ${SwMenuItems}>li>ul.active{display:block;}
    ${SwMenuItems}>li>ul li{
        font-size: 1.4rem;
        padding: 6px 6px 6px 35px;
        
        position: relative;
    }
    ${SwMenuItems}>li>ul li:last-child{border-bottom:0}
    ${SwMenuItems}>li>ul li>a:before {
        content: "";
        width: 5px;
        height: 5px;
        background: #8b8b8b;
        position: absolute;
        border-radius: 50%;
        left: 18px;
        top: 13px;
    }
    ${SwMenuItems}>li>ul li.active a{
        color: #8312d1;
        font-weight: 500;
    }
    ${SwMenuItems}>li>ul li.active a:before{
        background: #8312d1;
    }
    ${SwMenuItems}>li>a svg{vertical-align: sub;margin-right:8px}
    .toggleIcon {
        position: absolute;
        right: 8px;
        top: 8px;
        cursor: pointer;
        &.iconRotate{
        transform:rotate(180deg);
        }
    }
`
export const SwSidebarWrap = styled.div`

`
export const SwHeading1 = styled.h1`
    padding: 0px 10px;font-weight: 600; font-size: 1.8rem; line-height: 1.22; color: currentcolor;margin-bottom:20px;
`
// pagination
export const SwPaginationLeft = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    ${SwSelect}{width: auto;}
    span{font-size: 1.1rem;white-space: nowrap;color: #32324d;}
`
export const SwPaginationNav = styled.nav`
    display: flex;
    align-items: center;
    gap: 0 5px;
`
export const SwPaginationRight = styled.div`
    
`
export const SwPre = styled.span`
    padding: 8px 12px;
    border-radius: 4px;
    text-decoration: none;
    display: flex;
    position: relative;
    outline: none;
    font-size: 1.2rem;
    color: #32324d;
    &.desabled{opacity: 0.4}
    
`
export const SwNext = styled.span`
    padding: 8px 12px;
    border-radius: 4px;
    text-decoration: none;
    display: flex;
    position: relative;
    outline: none;
    font-size: 1.2rem;
    color: #32324d;
    &.desabled{opacity: 0.4}
`
export const SwNabItems = styled.ul`
    display: flex;
    align-items: center;
`
export const SwNabItem = styled.li`
    
`
export const SwPagination = styled.div`
    width: 100%;
    display: flex;
    justify-content: space-between;
    margin-top: 20px;
    ${SwNabItems} ${SwNabItem}{
        padding: 8px 12px;
        border-radius: 4px;
        text-decoration: none;
        display: flex;
        position: relative;
        outline: none;
        font-size: 1.2rem;
        color: #32324d;
        &.active{background: #f6f6f9;box-shadow: 0px 1px 4px rgba(33, 33, 52, 0.1);}
    }
`
export const SwTagItems = styled.ul`
    padding: 0;
`
export const SwTagItem = styled.li`
    border: 1px solid #ddd;
    border-radius: 11px;
    padding: 3px 10px;
    font-size: 12px;
    font-weight: 500;
    margin: 0 10px 5px 0;
    background: #f6f6f9;
    text-align: left;
    display: inline-block;
    span.iconTag{
        position: relative;
        top: 2px;
        right: -5px;
        cursor: pointer;
    }
`
export const SwTablePaginationCustom = styled.div`
    width: 100%;
    .MuiTablePagination-root .MuiToolbar-root .MuiTablePagination-selectLabel {
        font-size: 12px;
    }
    .MuiTablePagination-root .MuiInputBase-root {
        border: 1px solid #ddd;
        border-radius: 5px;
        font-size: 12px;
    }
    .MuiTablePagination-root .MuiTablePagination-displayedRows{
        padding: 8px 12px;
        border-radius: 4px;
        text-decoration: none;
        display: flex;
        position: relative;
        outline: none;
        font-size: 1.2rem;
        color: #32324d;
    }
    .MuiTablePagination-root .MuiTablePagination-actions .MuiButtonBase-root svg{
        width: 25px;
        height: 25px;
    }

`
