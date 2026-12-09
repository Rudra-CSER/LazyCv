import { createContext, useState } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const InterviewContext = createContext(null);

/** Holds the report list and the open report so pages don't refetch on every visit. */
export const InterviewProvider = ({ children }) => {
  const [report, setReport] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  return (
    <InterviewContext.Provider value={{ report, setReport, reports, setReports, loading, setLoading }}>
      {children}
    </InterviewContext.Provider>
  );
};
