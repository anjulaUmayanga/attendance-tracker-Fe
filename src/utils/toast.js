import { toast } from "react-toastify";

const showToast = (type = "success", message) => {
    switch (type) {
        case "success":
            toast.success(message);
            break;
        case "warning":
            toast.warning(message);
            break;
        case "error":
            toast.error(message);
            break;
        case "info":
            toast.info(message);
            break;
        default:
            toast.success(message);
    }
};

export default showToast;