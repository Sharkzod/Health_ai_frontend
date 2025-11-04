// components/ProductForm.js
import { useState } from 'react';

export default function ProductForm({ onNotification }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    gender: 'unisex',
    colours: [],
    bulkPrices: [{ minQuantity: '', price: '' }],
    videoLink: '',
    location: '',
    condition: 'new',
    deliveryTimelines: { min: '', max: '', unit: 'days' }, // Changed to object
    shippingAddress: '',
    shippingOption: 'standard',
    isShippedFromAbroad: false,
    category: '', // This should be a valid ObjectId
    sizes: [],
    images: [],
    isNegotiable: false
  });

  const [tempColour, setTempColour] = useState('');
  const [tempSize, setTempSize] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDeliveryTimelineChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      deliveryTimelines: {
        ...prev.deliveryTimelines,
        [field]: value
      }
    }));
  };

  const handleArrayInput = (field, value) => {
    if (value && !formData[field].includes(value)) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value]
      }));
    }
  };

  const removeArrayItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleBulkPriceChange = (index, field, value) => {
    const newBulkPrices = [...formData.bulkPrices];
    newBulkPrices[index][field] = value;
    setFormData(prev => ({ ...prev, bulkPrices: newBulkPrices }));
  };

  const addBulkPrice = () => {
    setFormData(prev => ({
      ...prev,
      bulkPrices: [...prev.bulkPrices, { minQuantity: '', price: '' }]
    }));
  };

  const removeBulkPrice = (index) => {
    setFormData(prev => ({
      ...prev,
      bulkPrices: prev.bulkPrices.filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, base64]
        }));
        setImagePreview(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    if (imagePreview && index === 0) {
      setImagePreview(formData.images.length > 1 ? formData.images[1] : null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate category field (should be a valid ObjectId)
    //   if (!formData.category || !/^[0-9a-fA-F]{24}$/.test(formData.category)) {
    //     onNotification('Please enter a valid category ID (24-character hex string)', 'error');
    //     setLoading(false);
    //     return;
    //   }

      // Get the token
      const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGQwYzQ2NTcxMDc4NDNjMDQzNmJmMzUiLCJpYXQiOjE3NTg1MTIyMjksImV4cCI6MTc1ODU5ODYyOX0.BM2YKMHVXRxEDtewQS12-FpQ7TpFDa1NarKuAHYt8KY";
      
      // Prepare data for API - ensure deliveryTimelines is properly formatted
      const apiData = {
        ...formData,
        // Ensure deliveryTimelines is an object with proper structure
        deliveryTimelines: formData.deliveryTimelines.min || formData.deliveryTimelines.max 
          ? formData.deliveryTimelines 
          : undefined
      };

      const response = await fetch('http://localhost:4000/api/products/create-product', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(apiData)
      });

      const data = await response.json();
      console.log('Response data:', data);
      if (response.ok) {
        onNotification('Product created successfully!', 'success');
        // Reset form
        setFormData({
          name: '',
          description: '',
          price: '',
          gender: 'unisex',
          colours: [],
          bulkPrices: [{ minQuantity: '', price: '' }],
          videoLink: '',
          location: '',
          condition: 'new',
          deliveryTimelines: { min: '', max: '', unit: 'days' },
          shippingAddress: '',
          shippingOption: 'standard',
          isShippedFromAbroad: false,
          category: '',
          sizes: [],
          images: [],
          isNegotiable: false
        });
        setImagePreview(null);
      } else {
        onNotification(`Error: ${data.message || 'Failed to create product'}`, 'error');
      }
    } catch (error) {
      onNotification('Error connecting to the server', 'error');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Basic Information</h2>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            required
            min="0"
            step="0.01"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="unisex">Unisex</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
          <select
            name="condition"
            value={formData.condition}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="new">New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>
        
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows="3"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {/* Category - must be a valid ObjectId */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category ID (24-character hex string)
          </label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            // required
            // pattern="[0-9a-fA-F]{24}"
            // title="Must be a 24-character hexadecimal string"
            placeholder="e.g., 67fabc6d8372b786cfc0b6b0"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {/* Colours */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Colours</label>
          <div className="flex">
            <input
              type="text"
              value={tempColour}
              onChange={(e) => setTempColour(e.target.value)}
              placeholder="Add a colour"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => {
                handleArrayInput('colours', tempColour);
                setTempColour('');
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-r-md hover:bg-blue-600"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap mt-2">
            {formData.colours.map((colour, index) => (
              <span key={index} className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded mr-2 mb-2 flex items-center">
                {colour}
                <button
                  type="button"
                  onClick={() => removeArrayItem('colours', index)}
                  className="ml-1 text-blue-500 hover:text-blue-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
        
        {/* Sizes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sizes</label>
          <div className="flex">
            <input
              type="text"
              value={tempSize}
              onChange={(e) => setTempSize(e.target.value)}
              placeholder="Add a size"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => {
                handleArrayInput('sizes', tempSize);
                setTempSize('');
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-r-md hover:bg-blue-600"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap mt-2">
            {formData.sizes.map((size, index) => (
              <span key={index} className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded mr-2 mb-2 flex items-center">
                {size}
                <button
                  type="button"
                  onClick={() => removeArrayItem('sizes', index)}
                  className="ml-1 text-green-500 hover:text-green-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
        
        {/* Bulk Pricing */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Bulk Prices</label>
          {formData.bulkPrices.map((bulkPrice, index) => (
            <div key={index} className="flex items-end mb-2">
              <div className="flex-1 mr-2">
                <label className="block text-sm text-gray-600 mb-1">Min Quantity</label>
                <input
                  type="number"
                  value={bulkPrice.minQuantity}
                  onChange={(e) => handleBulkPriceChange(index, 'minQuantity', e.target.value)}
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex-1 mr-2">
                <label className="block text-sm text-gray-600 mb-1">Price ($)</label>
                <input
                  type="number"
                  value={bulkPrice.price}
                  onChange={(e) => handleBulkPriceChange(index, 'price', e.target.value)}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                type="button"
                onClick={() => removeBulkPrice(index)}
                className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addBulkPrice}
            className="mt-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
          >
            Add Bulk Price
          </button>
        </div>
        
        {/* Delivery Timelines - now an object */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Timelines</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Min Days</label>
              <input
                type="number"
                value={formData.deliveryTimelines.min}
                onChange={(e) => handleDeliveryTimelineChange('min', e.target.value)}
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Max Days</label>
              <input
                type="number"
                value={formData.deliveryTimelines.max}
                onChange={(e) => handleDeliveryTimelineChange('max', e.target.value)}
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Unit</label>
              <select
                value={formData.deliveryTimelines.unit}
                onChange={(e) => handleDeliveryTimelineChange('unit', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Shipping Information */}
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4 text-gray-700 mt-6">Shipping Information</h2>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Option</label>
          <select
            name="shippingOption"
            value={formData.shippingOption}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="standard">Standard</option>
            <option value="express">Express</option>
            <option value="overnight">Overnight</option>
          </select>
        </div>
        
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Address</label>
          <input
            type="text"
            name="shippingAddress"
            value={formData.shippingAddress}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex items-center">
          <input
            type="checkbox"
            name="isShippedFromAbroad"
            checked={formData.isShippedFromAbroad}
            onChange={handleInputChange}
            className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label className="ml-2 block text-sm text-gray-700">Shipped from abroad</label>
        </div>
        
        {/* Additional Information */}
        <div className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4 text-gray-700 mt-6">Additional Information</h2>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Video Link</label>
          <input
            type="url"
            name="videoLink"
            value={formData.videoLink}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {/* Images */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          <div className="mt-4 flex flex-wrap">
            {formData.images.map((image, index) => (
              <div key={index} className="relative mr-4 mb-4">
                <img 
                  src={image} 
                  alt={`Preview ${index}`} 
                  className="h-24 w-24 object-cover rounded-md"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
        
        {/* Negotiable */}
        <div className="md:col-span-2 flex items-center">
          <input
            type="checkbox"
            name="isNegotiable"
            checked={formData.isNegotiable}
            onChange={handleInputChange}
            className="h-4 w-4 text-blue-500 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label className="ml-2 block text-sm text-gray-700">Price is negotiable</label>
        </div>
      </div>
      
      <div className="mt-8">
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 text-white py-3 px-4 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {loading ? 'Creating Product...' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}