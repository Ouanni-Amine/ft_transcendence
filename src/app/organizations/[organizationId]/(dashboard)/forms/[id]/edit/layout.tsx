import { ReactNode } from "react";

const EditLayout = ({ children }: { children: ReactNode }) => {
  return <div className="max-w-2xl mx-auto">{children}</div>;
};

export default EditLayout;
