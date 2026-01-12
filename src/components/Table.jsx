import React from "react";

const Table = ({ children, className = "", ...props }) => {
  const tableClasses = ["order_table", className].filter(Boolean).join(" ");

  return (
    <table className={tableClasses} {...props}>
      {children}
    </table>
  );
};

const TableHeader = ({ children, className = "", ...props }) => {
  const headerClasses = ["table-header", className].filter(Boolean).join(" ");

  return (
    <thead className={headerClasses} {...props}>
      {children}
    </thead>
  );
};

const TableBody = ({ children, className = "", ...props }) => {
  const bodyClasses = ["table-body", className].filter(Boolean).join(" ");

  return (
    <tbody className={bodyClasses} {...props}>
      {children}
    </tbody>
  );
};

const TableRow = ({ children, className = "", ...props }) => {
  const rowClasses = ["table-row", className].filter(Boolean).join(" ");

  return (
    <tr className={rowClasses} {...props}>
      {children}
    </tr>
  );
};

const TableHead = ({ children, className = "", ...props }) => {
  const headClasses = ["table-head", className].filter(Boolean).join(" ");

  return (
    <th className={headClasses} {...props}>
      {children}
    </th>
  );
};

const TableCell = ({ children, className = "", ...props }) => {
  const cellClasses = ["table-cell", className].filter(Boolean).join(" ");

  return (
    <td className={cellClasses} {...props}>
      {children}
    </td>
  );
};

Table.Header = TableHeader;
Table.Body = TableBody;
Table.Row = TableRow;
Table.Head = TableHead;
Table.Cell = TableCell;

export default Table;
