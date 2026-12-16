import { Link } from "react-router-dom";

interface CustomerMenuBarProps {
  active: "home" | "orders";
}

const ACTIVE_INDICATOR = (
  <svg
    width="42"
    height="11"
    viewBox="0 0 42 11"
    fill="none"
    className="mt-auto mb-0 mx-auto text-brand-gold"
    aria-hidden="true"
  >
    <path
      d="M11.5701 3.28661C17.2804 -0.520251 24.7196 -0.520257 30.4299 3.2866L42 11H0L11.5701 3.28661Z"
      fill="currentColor"
    />
  </svg>
);

function CustomerMenuBar({ active }: CustomerMenuBarProps) {
  const isHome = active === "home";
  const isOrders = active === "orders";

  return (
    <nav
      id="Menu-Bar"
      aria-label="Main navigation"
      className="flex relative h-[100px] w-full"
    >
      <div className="brand-surface-navy-card fixed bottom-0 z-30 h-[100px] w-full max-w-[640px] grid grid-cols-2 border-t border-brand-subtle">
        <Link
          to="/"
          aria-current={isHome ? "page" : undefined}
          className={`brand-focus-gold flex flex-col h-full items-center gap-2 pt-6 ${
            isHome ? "text-brand-gold" : "text-brand-periwinkle-light"
          }`}
        >
          <svg
            width="25"
            height="24"
            viewBox="0 0 25 24"
            fill="none"
            className="size-6 shrink-0"
            aria-hidden="true"
          >
            <path
              opacity="0.4"
              d="M21.455 8.01002L14.905 2.77002C13.625 1.75002 11.625 1.74002 10.355 2.76002L3.805 8.01002C2.865 8.76002 2.295 10.26 2.495 11.44L3.755 18.98C4.045 20.67 5.615 22 7.325 22H17.925C19.615 22 21.215 20.64 21.505 18.97L22.765 11.43C22.945 10.26 22.375 8.76002 21.455 8.01002Z"
              fill="currentColor"
            />
            <path
              d="M12.625 18.75C12.215 18.75 11.875 18.41 11.875 18V15C11.875 14.59 12.215 14.25 12.625 14.25C13.035 14.25 13.375 14.59 13.375 15V18C13.375 18.41 13.035 18.75 12.625 18.75Z"
              fill="currentColor"
            />
          </svg>
          <span className="font-semibold leading-none">Home</span>
          {isHome && ACTIVE_INDICATOR}
        </Link>
        <Link
          to="/customer/my-orders"
          aria-current={isOrders ? "page" : undefined}
          className={`brand-focus-gold flex flex-col h-full items-center gap-2 pt-6 ${
            isOrders ? "text-brand-gold" : "text-brand-periwinkle-light"
          }`}
        >
          <svg
            width="25"
            height="24"
            viewBox="0 0 25 24"
            fill="none"
            className="size-6 shrink-0"
            aria-hidden="true"
          >
            <path
              opacity="0.4"
              d="M22.375 8.37V15.82C22.375 15.97 22.325 16.12 22.195 16.25C20.745 17.71 18.165 20.31 16.685 21.8C16.555 21.94 16.385 22 16.215 22H8.245C5.555 22 3.375 19.82 3.375 17.13V8.37C3.375 5.68 5.555 3.5 8.245 3.5H17.505C20.195 3.5 22.375 5.68 22.375 8.37Z"
              fill="currentColor"
            />
            <path
              d="M9.165 6.29C8.745 6.29 8.415 5.95 8.415 5.54V2.75C8.415 2.34 8.745 2 9.165 2C9.585 2 9.915 2.34 9.915 2.75V5.53C9.915 5.95 9.585 6.29 9.165 6.29Z"
              fill="currentColor"
            />
            <path
              d="M16.585 6.29C16.165 6.29 15.835 5.95 15.835 5.54V2.75C15.835 2.33 16.175 2 16.585 2C17.005 2 17.335 2.34 17.335 2.75V5.53C17.335 5.95 17.005 6.29 16.585 6.29Z"
              fill="currentColor"
            />
            <path
              d="M15.655 12.71H8.235C7.815 12.71 7.485 12.37 7.485 11.96C7.485 11.55 7.825 11.21 8.235 11.21H15.655C16.075 11.21 16.405 11.55 16.405 11.96C16.405 12.37 16.075 12.71 15.655 12.71Z"
              fill="currentColor"
            />
            <path
              d="M12.875 16.42H8.235C7.815 16.42 7.485 16.08 7.485 15.67C7.485 15.25 7.825 14.92 8.235 14.92H12.875C13.295 14.92 13.625 15.26 13.625 15.67C13.625 16.08 13.295 16.42 12.875 16.42Z"
              fill="currentColor"
            />
            <path
              d="M22.375 15.8201C22.375 15.9701 22.325 16.1201 22.195 16.2501C20.745 17.7101 18.165 20.3101 16.685 21.8001C16.555 21.9401 16.385 22.0001 16.215 22.0001C15.885 22.0001 15.565 21.7401 15.565 21.3601V17.8601C15.565 16.4001 16.805 15.1901 18.325 15.1901C19.275 15.1801 20.595 15.1801 21.725 15.1801C22.115 15.1801 22.375 15.4901 22.375 15.8201Z"
              fill="currentColor"
            />
          </svg>
          <span className="font-semibold leading-none">Orders</span>
          {isOrders && ACTIVE_INDICATOR}
        </Link>
      </div>
    </nav>
  );
}

export default CustomerMenuBar;
