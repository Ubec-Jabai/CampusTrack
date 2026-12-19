package com.jabai.campustrack.Models.Enums;

public enum Department {
  COLLEGE_OF_ARTS_AND_SCIENCES("College of Arts and Sciences"),
  COLLEGE_OF_EDUCATION("College of Education"),
  COLLEGE_OF_BUSINESS_AND_ACCOUNTANCY("College of Business and Accountancy"),
  COLLEGE_OF_ENGINEERING("College of Engineering"),
  COLLEGE_OF_COMPUTER_STUDIES("College of Computer Studies"),
  COLLEGE_OF_CRIMINAL_JUSTICE_EDUCATION("College of Criminal Justice Education"),
  COLLEGE_OF_NURSING("College of Nursing"),
  COLLEGE_OF_ALLIED_HEALTH_SCIENCES("College of Allied Health Sciences"),
  COLLEGE_OF_HOSPITALITY_TOURISM_AND_CUSTOMS_ADMINISTRATION("College of Hospitality, Tourism and Customs Administration"),
  COLLEGE_OF_MARITIME_EDUCATION("College of Maritime Education"),
  SCHOOL_OF_LAW("School of Law");

  private final String displayName;

  Department(String displayName) {
    this.displayName = displayName;
  }

  public String getDisplayName() {
    return displayName;
  }
}
