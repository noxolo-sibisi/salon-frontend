import { useEffect, useState, useRef } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import SearchFilter from "./SearchFilter";
const API_BASE= "http://localhost:8080/api/salonservices";

const SalonService = ()=>{
  //search state
  const [searchTerm, setSearchTerm]= useState(""); 

// auth state
const { isLoading, isAuthenticated, loginWithRedirect,getAccessTokenSilently, logout, user } = useAuth0();
const hasRedirected = useRef(false);

  // Read state
 const [data, setData]= useState([]);
 const [isDataLoading, setIsDataLoading]= useState(true);
 const [error, setError]= useState(null);

//  Create form state
const [serviceName,setServiceName] = useState("");
const [servicePrice, setServicePrice]= useState("");
const [serviceStockStatus, setServiceStockStatus]= useState("");   

// update form state
const[editingId, setEditingId]= useState(null);
const[editingName, setEditingName]= useState("");
const[editingPrice, setEditingPrice]= useState("");
const[editingStockStatus, setEditingStockStatus]= useState("");
// modal visibility
const[showDeleteModal, setShowDeleteModal]= useState(false); 
const [serviceToDelete, setServiceToDelete]= useState(null);  



useEffect(() => {
  if (!isAuthenticated) {
    // Do nothing when not authenticated; welcome screen will show
    return;
  }

  const fetchService = async () => {
    setIsDataLoading(true);
    setError(null);
    try {
      const token = await getAccessTokenSilently();
      const response = await fetch(API_BASE, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error(`HTTP error status :${response.status}`);
      const jsonData = await response.json();
      setData(jsonData);
    } catch (err) {
      if (err.error === "consent_required" || err.error === "login_required") {
        if (!hasRedirected.current) {
          hasRedirected.current = true;
          await loginWithRedirect({
            authorizationParams: {
              audience: "https://salon-api",
              scope: "openid profile email"
            }
          });
        }
        return;
      }
      setError(err.message);
      console.error("fetch failed", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  fetchService();
}, [isAuthenticated, getAccessTokenSilently, loginWithRedirect]);
 

async function handleCreate() {
 if(!serviceName.trim() || !servicePrice || !serviceStockStatus.trim()){alert("All fields are required")
  return;
 }
  const newService = {
       name: serviceName,
       price: parseFloat(servicePrice),
       stockStatus: serviceStockStatus}

       try {
        const token = await getAccessTokenSilently();
        const response = await fetch(API_BASE, 
          {method:"POST",
           headers: {
             "Content-Type": "application/json",
             Authorization: `Bearer ${token}`
           },
           body: JSON.stringify(newService)  
          }
      );
        if(!response.ok) throw new Error(`HTTP error sttaus: ${response.status}`);
        const created = await response.json();
        setData(prev=> [...prev,created])

        setServiceName("");
        setServicePrice("");
        setServiceStockStatus("");

       } catch (err) {
  if ((err.error === "consent_required" || err.error === "login_required") && !hasRedirected.current) {
    hasRedirected.current = true;
    await loginWithRedirect({
      authorizationParams: {
        audience: "https://salon-api",
        scope: "openid profile email",
      }
    });
    return;
  }
        setError(err.message);
        console.log("Failed to create", err)
       }
    

  } 

 const handleDelete = async (id) => {
  const originalItems = [...data];
  setData((prev) => prev.filter((item) => item.id !== id));
  try {
    const token = await getAccessTokenSilently();
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (err) {
  if ((err.error === "consent_required" || err.error === "login_required") && !hasRedirected.current) {
    hasRedirected.current = true;
    await loginWithRedirect({
      authorizationParams: {
        audience: "https://salon-api",
        scope: "openid profile email",
      }
    });
    return;
  }
    console.error("Delete failed:", err);
    setData(originalItems);
    alert("Delete failed. Try again.");
  }
};

function handleEdit(service){
  setEditingId(service.id);
  setEditingName(service.name);
  setEditingPrice(String(service.price));
  setEditingStockStatus(service.stockStatus);
}

async function handleUpdate() {
if(!editingName.trim() || !editingPrice.trim() || !editingStockStatus.trim()){alert("All fields are required")
  return;
}

  const update = {
    name: editingName,
    price: parseFloat(editingPrice),
    stockStatus: editingStockStatus,
  };

  try {
    const token = await getAccessTokenSilently();
    const response = await fetch(`${API_BASE}/${editingId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(update)
    });
     if(!response.ok)throw new Error(`HTTP error status: ${response.status}`);
      const updated = await response.json();
      setData(prev=> prev.map(service=> service.id === editingId ? updated : service));
        
      setEditingId(null);

  } catch (err) {
  if ((err.error === "consent_required" || err.error === "login_required") && !hasRedirected.current) {
    hasRedirected.current = true;
    await loginWithRedirect({
      authorizationParams: {
        audience: "https://salon-api",
        scope: "openid profile email",
      }
    });
    return;
  }
    console.error("Update failed", err);
    alert("Update failed");
  }
};

function cancelEdit(){
  setEditingId(null);
}

// modal 
function openDeleteModal(service){
  setShowDeleteModal(true);
  setServiceToDelete(service);
}

function closeModal(){
  setShowDeleteModal(false);
  setServiceToDelete(null);
}

async function confirmDelete() {
  if(!serviceToDelete) return;
  await handleDelete(serviceToDelete.id);
  closeModal();
  
}



// login state


if (isLoading) {
  return <div>Loading authentication...</div>;
}
if (!isAuthenticated) {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-2xl font-bold mb-4">Welcome to Salon Manager</h1>
      <button 
        onClick={() => loginWithRedirect()}
        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Log In / Sign Up
      </button>
    </div>
  );
}
  

// data loading
if(isDataLoading)return <p>Loading Salon services...</p>
// error
 if(error)return <p>Error: {error}</p>

 const filteredData = data.filter(service => 
  service.name.toLowerCase().includes(searchTerm.toLowerCase())
 );

  return (
  <div className="container mx-auto px-4 py-8 max-w-6xl">
    {/* User Welcome Message and <h1> */}
      <div className="flex justify-between items-center mb-6">
      <h1 className="text-3xl font-bold text-gray-800">Salon Services</h1>
      <div className="flex items-center gap-4">
        <span className="text-gray-600">Welcome, {user?.name || user?.email}</span>
        <button 
          onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Log Out
        </button>
      </div>
    </div>

    {/* Add Service Form */}
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <h2 className="text-xl font-semibold text-gray-700 mb-4">Add New Service</h2>
      <div className="flex flex-wrap gap-4">
        <input
          type="text"
          value={serviceName}
          onChange={(e) =>setServiceName(e.target.value)}
          placeholder="Service name"
          className="flex-1 min-w-37.5 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="number"
          value={servicePrice}
          onChange={(e) => setServicePrice(e.target.value)}
          placeholder="Price (R)"
          className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={serviceStockStatus}
          onChange={(e) => setServiceStockStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
          <option value="In Stock">In Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>
        <button
          onClick={handleCreate}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200 cursor-pointer"
        >
          Add Service
        </button>
      </div>
    </div>


{/* Search Services */}

<div className="mb-4 flex justify-between items-center" >
  <SearchFilter
   value={searchTerm}
     onSearch={setSearchTerm}  
   placeholder="Search services by name..."
 

    />
</div>


    {/* Services Table */}
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price (R)</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.length === 0 ? (
            <tr>
              <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                No services yet. Add one above!
              </td>
            </tr>
          ) : (
            filteredData.map((service) => (
              <tr key={service.id}>
                {editingId === service.id ? (
                  // Edit Mode
                  <>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="w-full px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="number"
                        value={editingPrice}
                        onChange={(e) => setEditingPrice(e.target.value)}
                        className="w-24 px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={editingStockStatus}
                        onChange={(e) => setEditingStockStatus(e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option>In Stock</option>
                        <option>Out of Stock</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 space-x-2">
                      <button
                        onClick={handleUpdate}
                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-3 py-1 bg-gray-400 text-white rounded hover:bg-gray-500 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    </td>
                  </>
                ) : (
                  // View Mode
                  <>
                    <td className="px-6 py-4 font-medium text-gray-900">{service.name}</td>
                    <td className="px-6 py-4 text-gray-700">R{service.price}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        service.stockStatus === "In Stock"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}>
                        {service.stockStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 space-x-2">
                      <button
                        onClick={() => handleEdit(service)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => openDeleteModal(service)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>

    {/* Delete Confirmation Modal */}
    {showDeleteModal && serviceToDelete && (
      <div className="fixed inset-0 bg-gray-400 bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Delete</h3>
          <p className="text-gray-700 mb-6">
            Are you sure you want to delete "{serviceToDelete.name}"? This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-3">
            <button
              onClick={closeModal}
              className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);
         

}
export default SalonService;



