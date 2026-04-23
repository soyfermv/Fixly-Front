import React from "react";

const Pagination = ({
  currentPage,
  totalPages,
  totalRecords = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
}) => {
  const pageSizeOptions = [];
  for (let i = 5; i <= Math.min(totalRecords, 50); i += 5) {
    pageSizeOptions.push(i);
  }
  if (pageSizeOptions.length === 0) pageSizeOptions.push(5);

  const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  const getVisiblePages = () => {
    const delta = 2;
    const range = [];
    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }
    if (currentPage - delta > 2) range.unshift("...");
    if (currentPage + delta < totalPages - 1) range.push("...");
    if (totalPages >= 1) range.unshift(1);
    if (totalPages > 1) range.push(totalPages);
    return range;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 md:mt-10 px-1">

      {/* Left: info de registros */}
      <div className="flex items-center gap-2">
        <div className="h-8 w-1 rounded-full bg-green-500" />
        <p className="text-sm text-gray-400 font-medium">
          Mostrando{" "}
          <span className="text-gray-700 font-bold">{startRecord}–{endRecord}</span>
          {" "}de{" "}
          <span className="text-gray-700 font-bold">{totalRecords}</span>
          {" "}registros
        </p>
      </div>

      {/* Center: botones de página */}
      <div className="flex items-center gap-1">
        {/* Prev */}
        <button
          onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`group flex items-center justify-center w-9 h-9 rounded-xl border transition-all duration-200 font-semibold
            ${currentPage === 1
              ? "border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed"
              : "border-gray-200 bg-white text-gray-500 hover:border-green-400 hover:text-green-500 hover:shadow-md hover:shadow-green-100 cursor-pointer"
            }`}
        >
          <svg className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Números */}
        <div className="flex items-center gap-1 mx-1">
          {visiblePages.map((page, idx) =>
            page === "..." ? (
              <span
                key={`dots-${idx}`}
                className="w-9 h-9 flex items-center justify-center text-gray-300 text-sm font-bold tracking-widest"
              >
                ···
              </span>
            ) : (
              <button
                key={`page-${idx}`}
                onClick={() => onPageChange(page)}
                className={`relative w-9 h-9 flex items-center justify-center rounded-xl text-sm font-bold transition-all duration-200
                  ${page === currentPage
                    ? "bg-green-500 text-white shadow-lg shadow-green-200 scale-110"
                    : "bg-white border border-gray-200 text-gray-500 hover:border-green-300 hover:text-green-500 hover:shadow-md hover:shadow-green-50 hover:scale-105 cursor-pointer"
                  }`}
              >
                {page === currentPage && (
                  <span className="absolute inset-0 rounded-xl bg-green-400 opacity-30 blur-sm -z-10" />
                )}
                {page}
              </button>
            )
          )}
        </div>

        {/* Next */}
        <button
          onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`group flex items-center justify-center w-9 h-9 rounded-xl border transition-all duration-200 font-semibold
            ${currentPage === totalPages
              ? "border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed"
              : "border-gray-200 bg-white text-gray-500 hover:border-green-400 hover:text-green-500 hover:shadow-md hover:shadow-green-100 cursor-pointer"
            }`}
        >
          <svg className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Right: selector */}
      {onPageSizeChange && (
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">Por página</span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="appearance-none bg-white border border-gray-200 rounded-xl pl-3 pr-7 py-2 text-sm font-bold text-gray-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-green-400 transition-all hover:border-green-300 hover:shadow-sm shadow-sm"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
              <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Pagination;