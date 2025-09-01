import React, { useState } from "react";
import Select from "react-select";
import {Controller, Control } from "react-hook-form";

interface DropdownSearchProps {
  label: string;
  name: string;
  control: Control<any>;
  options: { label: string; value: string }[];
}

const DropdownSearch: React.FC<DropdownSearchProps> = ({ label, name, control, options }) => {
  return (
    <div style={{ marginBottom: "15px" }}>
        {label && (
      <label>{label}</label>
        )}
      <div>
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              options={options}
              isSearchable
              placeholder="Select an option..."             
            />
          )}
        />
      </div>
    </div>
  );
};

export default DropdownSearch;
