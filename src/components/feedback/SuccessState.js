function SuccessState({ title = 'Success', message }) {
  return (
    <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
      <p className="font-semibold">{title}</p>
      {message ? <p className="mt-1 leading-6">{message}</p> : null}
    </div>
  );
}

export default SuccessState;
