interface IInputFieldProps {
  success: boolean;
  errors: {
    field: string;
    message: string;
  }[];
}
export const getInputFieldError = (
  fieldname: string,
  state: IInputFieldProps
) => {
  const error = state.errors.find((error) => error.field === fieldname); //returns the full item
  return error?.message;
};
