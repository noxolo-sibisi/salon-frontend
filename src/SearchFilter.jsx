import React from "react";

const SearchFilter = ({value, onSearch, placeholder = "Search..."})=>{

    function handleChange(e){
    onSearch(e.target.value);
   };

   function clearSearch(){
    onSearch("");
   }

   
    

    return(
     <div className="flex gap-2 items-center">
        <input type="text" 
        placeholder={placeholder} 
        value={value} 
        onChange={handleChange} 
        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"/> 

       {value &&( <button onClick={clearSearch}
       className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition">
        Clear Search</button>)}

     </div>

    )
}
export default SearchFilter;