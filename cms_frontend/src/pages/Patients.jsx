import React from "react";
import PatientManagement from "./PatientManagement";

function Patients({ user }) {
  return <PatientManagement user={user} />;
}

export default Patients;
