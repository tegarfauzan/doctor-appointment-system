import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  editSpecialistSchema,
  EditSpecialistFormData,
} from "../../../schemas/specialistSchema";
import {
  useFetchSpecialist,
  useUpdateSpecialist,
} from "../../../hooks/useSpecialists";
import { ApiErrorResponse } from "../../../types/types";
import { AxiosError } from "axios";
import AdminTopBar from "../../../components/AdminTopBar";

const EditSpecialist = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imagePreview, setImagePreview] = useState(
    "/assets/images/icons/gallery-grey.svg"
  );

  useEffect(() => {
    if (!imagePreview.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const { data: specialist, isPending: isLoading } = useFetchSpecialist(
    Number(id)
  );

  const { mutate: updateSpecialist, isPending: isUpdating } =
    useUpdateSpecialist();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<EditSpecialistFormData>({
    resolver: zodResolver(editSpecialistSchema),
  });

  useEffect(() => {
    if (specialist) {
      setValue("name", specialist.name);
      setValue("price", specialist.price.toString());
      setValue("about", specialist.about);
      if (specialist.photo) {
        setImagePreview(specialist.photo);
      }
    }
  }, [specialist, setValue]);

  const onSubmit = (data: EditSpecialistFormData) => {
    setError("root", { type: "server", message: "" });

    updateSpecialist(
      { id: Number(id), ...data },
      {
        onSuccess: () => navigate("/admin/specialists"),
        onError: (error: AxiosError<ApiErrorResponse>) => {
          const { message, errors: fieldErrors } = error.response?.data || {};
          if (message) {
            setError("root", { type: "server", message });
          } else if (!fieldErrors) {
            setError("root", {
              type: "server",
              message: "Failed to update specialist. Please try again.",
            });
          }
          if (fieldErrors) {
            Object.entries(fieldErrors).forEach(([key, value]) => {
              setError(key as keyof EditSpecialistFormData, {
                type: "server",
                message: value[0],
              });
            });
          }
        },
      }
    );
  };

  return (
    <div id="Content" className="flex flex-col flex-1 p-6 pt-0">
        <AdminTopBar
          title="Edit Specialist"
          backTo="/admin/specialists"
          backLabel="Manage Specialist"
        />
        <main className="flex flex-col gap-5 flex-1">
          {isLoading ? (
            <p className="p-6 font-medium text-monday-gray">
              Loading specialist details...
            </p>
          ) : (
            <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col w-full rounded-3xl p-5 gap-5 bg-white"
          >
            <h2 className="font-semibold text-xl capitalize">
              Complete the form
            </h2>
            <div className="flex items-center justify-between">
              <p className="font-medium text-lg text-monday-gray">
                Upload Image
              </p>
              <div className="flex items-center justify-between w-[500px]">
                <div className="group relative flex size-[100px] p-[14px] rounded-2xl overflow-hidden items-center justify-center bg-monday-background">
                  <img
                    id="Thumbnail"
                    src={imagePreview}
                    className="size-full object-cover"
                    alt="icon"
                  />
                  <input
                    type="file"
                    id="File-Input"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setValue("photo", file, { shouldValidate: true });
                        setImagePreview(URL.createObjectURL(file));
                      } else {
                        setValue("photo", undefined, { shouldValidate: true });
                        setImagePreview(
                          specialist?.photo ||
                            "/assets/images/icons/gallery-grey.svg"
                        );
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn btn-black w-[152px] font-semibold text-nowrap"
                >
                  {imagePreview !== "/assets/images/icons/gallery-grey.svg"
                    ? "Change Photo"
                    : "Add Photo"}
                </button>
              </div>
            </div>
            {errors.photo && (
              <p className="text-monday-red">
                <span className="font-semibold text-lg text-monday-red leading-none group-[&.invalid]/errorState:block">
                  {errors.photo.message}
                </span>
              </p>
            )}

            <div className="flex items-center justify-between">
              <p className="font-medium text-lg text-monday-gray">
                Specialist Name
              </p>
              <div className="group/errorState flex flex-col gap-2 invalid">
                <label className="group relative w-[500px]">
                  <div className="flex items-center pr-4 absolute transform -translate-y-1/2 top-1/2 left-6 border-r-[1.5px] border-monday-border ">
                    <img
                      src="/assets/images/icons/stetoscop-grey.svg"
                      className="flex size-6 shrink-0"
                      alt="icon"
                    />
                  </div>
                  <p className="placeholder font-semibold text-monday-gray text-sm absolute -translate-y-1/2 left-[81px] top-[25px] group-has-[:placeholder-shown]:text-monday-black group-has-[:placeholder-shown]:text-lg group-has-[:placeholder-shown]:top-[36px] group-focus-within:top-[25px] transition-300">
                    Enter Name
                  </p>
                  <input
                    type="text"
                    {...register("name")}
                    className={`appearance-none w-full h-[72px] font-semibold text-lg rounded-3xl border-[2px] pl-20 pr-6 pb-[14.5px] pt-[34.5px] placeholder-shown:pt-[14.5px] focus:border-monday-black transition-300 ${
                      errors.name
                        ? "group-[&.invalid]/errorState:border-monday-red"
                        : "border-monday-border"
                    }`}
                    placeholder=""
                  />
                </label>
                {errors.name && (
                  <p className="text-monday-red">
                    <span className="font-semibold text-lg text-monday-red leading-none group-[&.invalid]/errorState:block">
                      {errors.name.message}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="font-medium text-lg text-monday-gray">
                Specialist Price
              </p>
              <div className="group/errorState flex flex-col gap-2 invalid">
                <label className="group relative w-[500px]">
                  <div className="flex items-center pr-4 absolute transform -translate-y-1/2 top-1/2 left-6 border-r-[1.5px] border-monday-border ">
                    <img
                      src="/assets/images/icons/money-grey.svg"
                      className="flex size-6 shrink-0"
                      alt="icon"
                    />
                  </div>
                  <p className="placeholder font-semibold text-monday-gray text-sm absolute -translate-y-1/2 left-[81px] top-[25px] group-has-[:placeholder-shown]:text-monday-black group-has-[:placeholder-shown]:text-lg group-has-[:placeholder-shown]:top-[36px] group-focus-within:top-[25px] transition-300">
                    Enter Price
                  </p>
                  <input
                    type="number"
                    {...register("price")}
                    className={`appearance-none w-full h-[72px] font-semibold text-lg rounded-3xl border-[2px] pl-20 pr-6 pb-[14.5px] pt-[34.5px] placeholder-shown:pt-[14.5px] focus:border-monday-black transition-300
                      ${
                        errors.price
                          ? "group-[&.invalid]/errorState:border-monday-red"
                          : "border-monday-border"
                      }`}
                    placeholder=""
                  />
                </label>
                {errors.price && (
                  <p className="text-monday-red">
                    <span className="font-semibold text-lg text-monday-red leading-none group-[&.invalid]/errorState:block">
                      {errors.price.message}
                    </span>
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="font-medium text-lg text-monday-gray">
                Specialist About
              </p>
              <div className="group/errorState flex flex-col gap-2 invalid">
                <label
                  className={`group flex py-4 px-6 rounded-3xl border-[2px] transition-300 w-[500px] ${
                    errors.about
                      ? "group-[&.invalid]/errorState:border-monday-red"
                      : "border-monday-border"
                  } focus-within:border-monday-black`}
                >
                  <div className="flex h-full pr-4 pt-2 border-r-[1.5px] border-monday-border ">
                    <img
                      src="/assets/images/icons/note-text-grey.svg"
                      className="flex size-6 shrink-0"
                      alt="icon"
                    />
                  </div>
                  <div className="flex flex-col gap-[6px] pl-4 w-full">
                    <p className="placeholder font-semibold text-monday-gray text-sm group-has-[:placeholder-shown]:text-lg group-has-[:placeholder-shown]:text-monday-black transition-300">
                      Enter Description
                    </p>
                    <textarea
                      className="appearance-none outline-none w-full font-semibold text-lg leading-[160%]"
                      rows={3}
                      {...register("about")}
                      placeholder=""
                      defaultValue={""}
                    />
                  </div>
                </label>
                {errors.about && (
                  <p className="text-monday-red">
                    <span className="font-semibold text-lg text-monday-red leading-none group-[&.invalid]/errorState:block">
                      {errors.about.message}
                    </span>
                  </p>
                )}
              </div>
            </div>
            {errors.root?.message && (
              <p
                role="alert"
                className="rounded-2xl bg-monday-red/10 p-4 font-semibold text-monday-red"
              >
                {errors.root.message}
              </p>
            )}
            <div className="flex items-center justify-end gap-4">
              <Link
                to={`/admin/specialists/`}
                className="btn btn-red font-semibold"
              >
                Cancel
              </Link>
              <button
                disabled={isUpdating}
                type="submit"
                className="btn btn-primary font-semibold rounded-full"
              >
                {isUpdating ? "Saving..." : "Save Specialist"}
              </button>
            </div>
          </form>
          )}
        </main>
      </div>
  );
};

export default EditSpecialist;
