import { createContext, useReducer, useContext } from "react";

export const ProductContext = createContext();

export const productReducer = (state, action) => {
  switch (action.type) {
    case "SET_PRODUCTS":
      return {
        ...state,
        products: action.payload,
        isLoading: false,
      };
    case "SET_LOADING":
      return {
        ...state,
        isLoading: action.payload,
      };
    case "TOGGLE_PRODUCT_SELECTION":
      const productId = action.payload;
      const isSelected = state.selectedProducts.includes(productId);
      return {
        ...state,
        selectedProducts: isSelected
          ? state.selectedProducts.filter((id) => id !== productId)
          : [...state.selectedProducts, productId],
      };
    case "SELECT_ALL_PRODUCTS":
      return {
        ...state,
        selectedProducts: state.products.map((product) => product.id),
      };
    case "CLEAR_SELECTION":
      return {
        ...state,
        selectedProducts: [],
      };
    case "SET_FILTERS":
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };
    case "CLEAR_FILTERS":
      return {
        ...state,
        filters: {
          search: "",
          status: [],
          category: [],
          isTrusted: null,
          isCommodity: null,
        },
      };
    case "DELETE_PRODUCT":
      return {
        ...state,
        products: state.products.filter(
          (product) => product.id !== action.payload
        ),
        selectedProducts: state.selectedProducts.filter(
          (id) => id !== action.payload
        ),
      };
    case "DELETE_PRODUCTS":
      return {
        ...state,
        products: state.products.filter(
          (product) => !action.payload.includes(product.id)
        ),
        selectedProducts: [],
      };
    case "UPDATE_PRODUCT":
      const { id, updates } = action.payload;
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === id ? { ...product, ...updates } : product
        ),
      };
    default:
      return state;
  }
};

export const ProductContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(productReducer, {
    products: [],
    selectedProducts: [],
    filters: {
      search: "",
      status: [],
      category: [],
      isTrusted: null,
      isCommodity: null,
    },
    isLoading: false,
  });

  const toggleProductSelection = (productId) => {
    dispatch({ type: "TOGGLE_PRODUCT_SELECTION", payload: productId });
  };

  const selectAllProducts = () => {
    dispatch({ type: "SELECT_ALL_PRODUCTS" });
  };

  const clearSelection = () => {
    dispatch({ type: "CLEAR_SELECTION" });
  };

  const setFilters = (filters) => {
    dispatch({ type: "SET_FILTERS", payload: filters });
  };

  const clearFilters = () => {
    dispatch({ type: "CLEAR_FILTERS" });
  };

  const deleteProduct = (productId) => {
    dispatch({ type: "DELETE_PRODUCT", payload: productId });
  };

  const deleteProducts = (productIds) => {
    dispatch({ type: "DELETE_PRODUCTS", payload: productIds });
  };

  const updateProduct = (productId, updates) => {
    dispatch({ type: "UPDATE_PRODUCT", payload: { id: productId, updates } });
  };

  return (
    <ProductContext.Provider
      value={{
        ...state,
        toggleProductSelection,
        selectAllProducts,
        clearSelection,
        setFilters,
        clearFilters,
        deleteProduct,
        deleteProducts,
        updateProduct,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProductStore = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error(
      "useProductStore must be used within a ProductContextProvider"
    );
  }
  return context;
};
