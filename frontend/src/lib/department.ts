import { Department } from "@/types/department";

export interface DepartmentOption {
  id: Department;
  label: string;
}

export const DEPARTMENT_OPTIONS: DepartmentOption[] = [
  { id: Department.COLLEGE_OF_ARTS_AND_SCIENCES, label: "College of Arts and Sciences" },
  { id: Department.COLLEGE_OF_EDUCATION, label: "College of Education" },
  { id: Department.COLLEGE_OF_BUSINESS_AND_ACCOUNTANCY, label: "College of Business and Accountancy" },
  { id: Department.COLLEGE_OF_ENGINEERING, label: "College of Engineering" },
  { id: Department.COLLEGE_OF_COMPUTER_STUDIES, label: "College of Computer Studies" },
  { id: Department.COLLEGE_OF_CRIMINAL_JUSTICE_EDUCATION, label: "College of Criminal Justice Education" },
  { id: Department.COLLEGE_OF_NURSING, label: "College of Nursing" },
  { id: Department.COLLEGE_OF_ALLIED_HEALTH_SCIENCES, label: "College of Allied Health Sciences" },
  {
    id: Department.COLLEGE_OF_HOSPITALITY_TOURISM_AND_CUSTOMS_ADMINISTRATION,
    label: "College of Hospitality, Tourism and Customs Administration",
  },
  { id: Department.COLLEGE_OF_MARITIME_EDUCATION, label: "College of Maritime Education" },
  { id: Department.SCHOOL_OF_LAW, label: "School of Law" },
];

export function isDepartment(value: string): value is Department {
  return DEPARTMENT_OPTIONS.some((option) => option.id === value);
}

export function formatDepartment(department: Department | null | undefined): string {
  if (!department) {
    return "—";
  }

  return (
    DEPARTMENT_OPTIONS.find((option) => option.id === department)?.label ??
    department
  );
}
