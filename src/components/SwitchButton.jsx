import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';

const updateRating  = async (initName, rating) => {
  try {
    const res = await fetch(`/api/admin/block`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({
        "name": initName,
        "rating": rating
      }),
    });
    const res_data = await res.json();
    if (res_data.success) {
      toast.success('操作成功!');
    } else {
      toast.error('操作失败!');
    }
  } catch (error) {
    toast.error(error.message);
  }
};

const Switcher = ({ initialChecked, initName }) => {
  const [isChecked, setIsChecked] = useState(Number(initialChecked) === 3);
  // const isDisabled = initialChecked > 3;
  // console.log(initName);
  const isDisabled = initName.startsWith('/file') || initName.startsWith('/cfile') || initName.startsWith('/rfile');

  useEffect(() => {
    setIsChecked(Number(initialChecked) === 3);
  }, [initialChecked]);

  const handleCheckboxChange = async () => {
    // console.log(isDisabled);
    if (!isDisabled) return;

    const newRating = isChecked ? 1 : 3;
    await updateRating(initName, newRating);
    setIsChecked(!isChecked);
  };




  return (
    <label className="autoSaverSwitch relative inline-flex cursor-pointer select-none items-center has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40" title="拉黑">
      <input
        type="checkbox"
        name="autoSaver"
        className="sr-only"
        checked={isChecked}
        onChange={handleCheckboxChange}
        disabled={!isDisabled}
        aria-label={`${isChecked ? '取消拉黑' : '拉黑'} ${initName}`}
      />
      <span
        className={`slider mx-1 flex h-[22px] w-[40px] items-center rounded-full p-[3px] duration-200 ${isChecked ? 'bg-red-500' : 'bg-slate-200'}`}
      >
        <span
          className={`dot h-4 w-4 rounded-full bg-white shadow-sm duration-200 ${isChecked ? 'translate-x-[18px]' : ''}`}
        ></span>
      </span>

      {/* <span className="label flex items-center text-sm font-medium text-black">
               <span className="pl-1"> {isChecked ? 'On' : 'Off'} </span>
      </span> */}
    </label>
  );
};

export default Switcher;
