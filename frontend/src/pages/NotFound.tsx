import { Link } from "react-router-dom";
import { usePageTitle } from "@/hooks/usePageTitle";

const NotFound = () => {
  usePageTitle("Page not found");
  return (
    <div className="py-20 text-center">
      <h1 className="mb-2 text-xl font-semibold text-foreground">Page not found</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        The address may be mistyped, or the page was removed.
      </p>
      <Link to="/" className="text-sm text-primary underline">
        Go to the dashboard
      </Link>
    </div>
  );
};

export default NotFound;
