import React from "react";
import RippleButton from "./RippleButton";
import CustomSelect from "./CustomSelect";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PageLoader from "./PageLoader";

const DataTable = ({
  columns = [],
  data = [],
  selectedRows = [],
  onSelectRow,
  onSelectAll,
  isAllSelected = false,
  onHeaderClick,
  editingHeader,
  headerText,
  tempHeaderText,
  onHeaderChange,
  onHeaderSave,
  onHeaderCancel,
  onHeaderKeyPress,
  isLoading = false,
  loadingText = "Loading...",
  tabs = null,
  pagination = null,
  renderCustomTable = null,
  noDataMessage = null,
  totalCount,
}) => {
  if (isLoading) {
    return (
      <div className="table_loading_wrapper">
        <div className="loading_container">
          <PageLoader />
          <div className="loading_text">{loadingText}</div>
        </div>
      </div>
    );
  }

  // Calculate pagination values
  const paginationInfo = pagination
    ? (() => {
        const { rowsPerPage, totalRows, currentPage } = pagination;
        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = startIndex + rowsPerPage;
        const totalPages = Math.ceil(totalRows / rowsPerPage);
        return { startIndex, endIndex, totalPages };
      })()
    : null;

  return (
    <>
      {/* Tabs Section - Outside table-responsive */}
      {tabs && tabs.tabs && tabs.tabs.length > 0 && (
        <div className="tab_header">
          <ul className="nav_tabs">
            {tabs.tabs.map((tab) => (
              <li key={tab.key} className="m-0">
                <RippleButton
                  className={`tab_btn ${
                    tabs.activeTab === tab.key ? "active" : ""
                  }`}
                  onClick={() => tabs.onTabClick && tabs.onTabClick(tab.key)}
                >
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className="tab_count">{tab.count}</span>
                  )}
                </RippleButton>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Table Section - Inside table-responsive wrapper */}
      <div className="table-responsive">
        <div className="order_table_wrapper">
          {renderCustomTable ? (
            renderCustomTable()
          ) : (
            <table className="order_table">
              <thead>
                <tr>
                  {onSelectRow && (
                    <th>
                      <RippleButton
                        className="checkbox_wrapper"
                        onClick={onSelectAll}
                      >
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={isAllSelected}
                          readOnly
                        />
                      </RippleButton>
                    </th>
                  )}
                  {columns.map((col) => (
                    <th key={col.accessor}>
                      {col.accessor === "basePrice" &&
                      editingHeader === "basePrice" ? (
                        <div className="header_edit_container">
                          <input
                            type="text"
                            value={tempHeaderText}
                            onChange={onHeaderChange}
                            onKeyDown={onHeaderKeyPress}
                            onBlur={onHeaderSave}
                            className="header_edit_input"
                            autoFocus
                          />
                        </div>
                      ) : (
                        <span
                          className={
                            col.accessor === "basePrice"
                              ? "editable_header"
                              : ""
                          }
                          onClick={() =>
                            col.accessor === "basePrice" &&
                            onHeaderClick(col.accessor)
                          }
                          style={{
                            cursor:
                              col.accessor === "basePrice"
                                ? "pointer"
                                : "default",
                          }}
                        >
                          {col.accessor === "basePrice"
                            ? headerText
                            : col.label}
                        </span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row.id}>
                    {onSelectRow && (
                      <td>
                        <RippleButton
                          className="checkbox_wrapper"
                          onClick={() => onSelectRow(row.id)}
                        >
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={selectedRows.includes(row.id)}
                            readOnly
                          />
                        </RippleButton>
                      </td>
                    )}

                    {columns.map((col) => (
                      <td key={col.accessor}>
                        {col.render
                          ? col.render(row[col.accessor], row)
                          : row[col.accessor]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* No Data Message - Between table and pagination */}
      {!isLoading && data.length === 0 && noDataMessage && (
        <h6 className="no_data_found">{noDataMessage}</h6>
      )}

      {/* Pagination Section - Outside table-responsive */}
      {pagination && paginationInfo && (
        <div className="pagination_container">
          <div className="pagination_info">
            <div className="page_inf">
              <span>Rows per page:</span>
              <CustomSelect
                options={
                  pagination.rowsPerPageOptions || [10, 20, 50, 100, 125]
                }
                value={pagination.rowsPerPage}
                onChange={(val) => {
                  pagination.onRowsPerPageChange &&
                    pagination.onRowsPerPageChange(val);
                }}
              />
            </div>
            <div className="row_count">
              {pagination.totalRows === 0
                ? "0 of 0"
                : `${paginationInfo.startIndex + 1}–${Math.min(
                    paginationInfo?.endIndex,
                    pagination.totalRows
                  )} of ${totalCount || pagination.totalRows}`}
            </div>

            <div className="pagination_controls">
              <RippleButton
                disabled={pagination.currentPage === 1}
                onClick={() => {
                  if (pagination.onPageChange) {
                    pagination.onPageChange(
                      Math.max(pagination.currentPage - 1, 1)
                    );
                  }
                }}
              >
                <ChevronLeft />
              </RippleButton>
              <RippleButton
                disabled={
                  pagination.currentPage === paginationInfo.totalPages ||
                  paginationInfo.totalPages === 0
                }
                onClick={() => {
                  if (pagination.onPageChange) {
                    pagination.onPageChange(
                      Math.min(
                        pagination.currentPage + 1,
                        paginationInfo.totalPages
                      )
                    );
                  }
                }}
              >
                <ChevronRight />
              </RippleButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DataTable;
