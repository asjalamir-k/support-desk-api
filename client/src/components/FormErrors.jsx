// Shows an API error: the main message plus any field errors from a 422.
const FormErrors = ({ error }) => {
  if (!error) return null;

  return (
    <div className="form-error" role="alert">
      <p>{error.message}</p>
      {error.errors?.length > 0 && (
        <ul>
          {error.errors.map((e) => (
            <li key={`${e.field}-${e.message}`}>{e.message}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export { FormErrors };
