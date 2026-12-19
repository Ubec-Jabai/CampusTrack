package com.jabai.campustrack.Exceptions.CustomExceptions;

public class ImmutableStudentNumberException extends RuntimeException {
  public ImmutableStudentNumberException(String message) {
    super(message);
  }
}
