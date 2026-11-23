import { ReactNode } from "react";

// Layout for the edit page only: keeps the editor in a narrow centered
// column (max 672px), like Tally / Google Forms.
const EditLayout = ({ children }: { children: ReactNode }) => {
  return <div className="max-w-2xl mx-auto">{children}</div>;
};

export default EditLayout;
