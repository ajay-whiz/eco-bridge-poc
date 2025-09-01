import React, { useEffect, useRef, useState } from "react";
import { SwError, SwInput } from "../style-component/sw-global.style";

type TreeNode = {
  key: string,
  id: string;
  label: string;
  children?: TreeNode[];
  page_file_name:string
};

type TreeDropdownProps = {
  treeData: TreeNode[];
  selectedItems: string[];
  onSelectId: (selected: any) => void;
  onSelect: (selected: any) => void;
  placeholder?: string;
};

const TreeDropdown: React.FC<TreeDropdownProps> = ({ treeData, selectedItems, onSelect, onSelectId, placeholder = "Select Options" }) => {
  const [search, setSearch] = useState("");
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    //call your increment function here
    if(typeof(selectedItems) == 'string'){
      setSearch(selectedItems)
    }
    else if(typeof(selectedItems) == 'object'){
      setSearch('')
    }
},[selectedItems])

  const toggleSelection = (data: any) => {
    if (data) {
        onSelect(data?.page_file_name);
        onSelectId(data?.documentId)
        setIsDropdownOpen(false)
        setSearch(data?.page_file_name)
    }
  };

  const findElementsAtDepth = (arr:any, targetDepth:any, currentDepth = 1):any =>{
    let result = [];
    for (let item of arr) {
        if (Array.isArray(item)) {
            result.push(...findElementsAtDepth(item, targetDepth, currentDepth + 1));
        } else if (currentDepth === targetDepth) {
            result.push(item);
        }
    }
    return result;
}

  const toggleExpand = (id: string) => {
    setExpandedNodes((prev) =>
      prev.includes(id) ? prev.filter((node) => node !== id) : [id]
    );
  };

  const filterTree = (nodes: TreeNode[]): TreeNode[] => {
    return nodes
      .map((node) => {
        if (node?.page_file_name?.toLowerCase().includes(search?.toLowerCase())) {
          return node;
        }
        if (node.children) {
          const filteredChildren = filterTree(node.children);
          if (filteredChildren.length > 0) {
            return { ...node, children: filteredChildren };
          }
        }
        return null;
      })
      .filter((node) => node !== null) as TreeNode[];
  };

  const filteredTree = filterTree(treeData);

  useEffect(() => {
    document.addEventListener('click', handleClickOutside, true);
    return () => {
      document.removeEventListener('click', handleClickOutside, true);
    };
  }, []);

  const handleClickOutside = (event:any) => {
    if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
      setIsDropdownOpen(false)
    }
 }
const css = ` 
.DropDownTreeItems {
  position: absolute;
  width: 100%;
  z-index: 9;
  background: #fff;
  box-shadow: 0px 1px 4px rgba(33, 33, 52, 0.1);
  top: 34px;
  font-size: 1.4rem;
  line-height: 1.43;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #32324d;
  border: 1px solid #ddd;
  border-radius: 5px;
  max-height: 220px;
  overflow-x: auto;
}
  .DropDownTreeItems li span{
    width: 100%;
    display: block;
    cursor: pointer;
    padding: 5px 10px;
    border-radius: 4px;
    &:hover{
      background: #4945ff;
      color: #fff;
    }
  }
  .DropDownTreeItems>li>span{
  border-radius: 0px;
  }
 .DropDownTreeItems li .children {
    padding-left: 20px;
}
    .DropDownTreeItems .no-results{
      color: #ff0000;
      margin-top: 4px;
      font-size: 12px;
    }
`
  return (
    <div ref={wrapperRef} style={{ position: "relative" }}>
      <style>
        {css}
      </style>
      <SwInput
        type="text"
        placeholder="Select category"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
      />
      
      {isDropdownOpen && (
        <div className="DropDownTree">
          {filteredTree.length > 0 ? (
            <ul className="DropDownTreeItems">
              {filteredTree.map((node) => (
                <TreeNodeItem
                  key={node.id}
                  node={node}
                  selectedItems={selectedItems}
                  expandedNodes={expandedNodes}
                  toggleSelection={toggleSelection}
                  toggleExpand={toggleExpand}
                />
              ))}
            </ul>
          ) : (
            <SwError className="no-results">No results found</SwError>
          )}
        </div>
      )}
    </div>
  );
};

// Recursive Component for Tree Nodes
const TreeNodeItem: React.FC<{
  node: TreeNode;
  selectedItems: string[];
  expandedNodes: string[];
  toggleSelection: (id: any) => void;
  toggleExpand: (id: string) => void;
}> = ({ node, selectedItems, expandedNodes, toggleSelection, toggleExpand }) => {
  const isSelected = selectedItems.includes(node.id);
  const isExpanded = expandedNodes.includes(node.id);

  return (
    <li>
      <span onClick={() => toggleSelection(node)}> {node.page_file_name}</span>
      {node.children && (
        <ul className="children">
          {node.children.map((child) => (
            <TreeNodeItem
              key={child.id}
              node={child}
              selectedItems={selectedItems}
              expandedNodes={expandedNodes}
              toggleSelection={toggleSelection}
              toggleExpand={toggleExpand}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

export default TreeDropdown;
