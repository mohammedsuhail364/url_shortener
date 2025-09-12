function Loader() {
  return (
    <div className="flex justify-center items-center w-full h-[450px]">
      <div className="flex flex-col items-center gap-2">
        {/* Spinner */}
        <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
        
        {/* Optional text */}
        <p className="text-slate-600 text-sm">Loading...</p>
      </div>
    </div>
  )
}

export default Loader
