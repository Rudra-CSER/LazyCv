// Photos from Unsplash, loaded from Unsplash's image CDN as its guidelines ask.
// Each has a tiny blurred placeholder (decoded from Unsplash's blur hash) that shows while it loads,
// or for good if the image host can't be reached.
const cdn = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=75`;

export const PHOTOS = {
  student: {
    id: "photo-1758525861725-e0fcc0c1301c",
    src: cdn("photo-1758525861725-e0fcc0c1301c"),
    alt: "A student at a table writing notes next to an open book",
    credit: { name: "Vitaly Gariev", url: "https://unsplash.com/@silverkblack?utm_source=lazycv&utm_medium=referral" },
    position: "50% 40%",
    placeholder: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAASCAIAAAC1qksFAAACr0lEQVR42k1VUZKsOAyT7My7/5n2BPu3VxmIJe1HoF9TFIRURbJl2fCff/8DQAJgASQJEESCAHFs25Kk0cxoRqORPJIdJ0jOySoWWVXPguTCe/HzAJFnM+dOkOTzchLb7xpIzslD9IUHrHfNv0RBAIQ4kIYNOXYkS5Y0ks5H8oZPFosJADAkWSAXCH4CPzF8rsCGHdmSZzRbM7P3jLY0Dz5BFqs6BIqFkCRRBXJ9owMEmEeao0SkaDyjvbXvvfc9+96zpbHtnFi7emXVqlQQECxUsWp9qcMAPEl8lFEkz/hBv/Z933tfs/fMdhyEVdVr/QSs6nZQIKpYjar1VVsc9Y/uT+zKjPdo37qvua99X/d9XXvfmu0IRHX3ckBy1UrnABZYZC88ivCbwDklzbzh33vue65rX7/3/XvNvmZ2YhC91vpD1lK7FScBQoIEuV5H5lT4QdcJ3xrtR/2577mvff/u+9r7uqWduIoxyNaS5QN/RD4VXcc3xzwHPYbf5hpZp7VGs2dvzZ65Z7Y8Cpwq0lnOQXfg4G0YJCv2k0L4ZOBYeaw+M08La0YeWbYSBQYBEgxoMqTDQ3BuOeCCnVd9Gw5OQ1nWPCTSJ/3Xg6ywH6+wm9VghQx4oKWwAqzIpwoOkth40GVrrLEUKzGQA726Kz9hkehi91q9mt1gvQQYAYxrxX6s+XaWFUueh+CgMyZQxV7N/ITEWvXurP75qW5WBbQpgQwCHoLgM8XsPJNBftAtxGCK6C4eo3cxINFkd/fqrtWsBupkACUB+Uh0ZqVtO/ZRXC+68IaPquoFFhMGRZzp3F3V3awCmFAKAhPFlbwEflOQc7xi5UFPMSiwCwR8vsBDwKpiVRVZIR3AQEDGWMcYh+IpdPzMihjfbUOyANSxZp2Nh+PM6vOzCgM458/wP75QcKSffQdDAAAAAElFTkSuQmCC",
  },
  desk: {
    id: "photo-1632152133952-98b268dc4b86",
    src: cdn("photo-1632152133952-98b268dc4b86"),
    alt: "Printed papers and a pen on a wooden desk",
    credit: { name: "2H Media", url: "https://unsplash.com/@2hmedia?utm_source=lazycv&utm_medium=referral" },
    position: "50% 50%",
    placeholder: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAUCAIAAAAVyRqTAAAD40lEQVR42k2V3Y7cRBCFT1WX7bEn2SQQESGQApc8BBIXSLwPbwsXKAJElCgJmZ2x+69+uPDMsq2jVlktfzpdPu2mX3/+Jcx03dr7D/XN7xnIQAUMSMAMPAHugGc//Xj3+runr14dv/xiuXs2HZdhOvAgROQRqtp7q7XWklsprRbtXYgpgigRCePRIIAeFZQSJSZmZqabmBlEFEHMRExEj2YWGoWMyAZaRrqBGAiAgAQwkL55kQ6HNI4yjmkY0zDIMMo4sgiIKDyI3COZpaSchJOxu9BhZDeH0XGir5/x2xPf6AlIgADy8pUcl2Fehnke5nmc5+EwD9PEg4DI3Yk1QOauakktmYdDeJnCjMlZD/zlc3p7YoBvlgUQYHj+Yjw+GZdlXJZxXsZ5GZdlmKYkApC5ceq7cbMwc7eIIOF5DPMr+u4JPwOdrg25cr/FcHc3HI87erppmCZOAiIzY+lB7A4zVzVXj4CkaXR3JmOdeJnpK/ANvfdEXn43HI/DMg/LPM67lmne0SlAZkacPHauSldTc4fQNLA5h9I00GGkYyIY3RqSgPTkTubDcPhf417srgFVBZF7aFeRLtI0qScXEgEbmZAIBqHxKfD5IXYsSIeZxzEN456Kx+IkCIA5AtotycAizMKJiVmIORBgBhOYkQSEiFu8n4JEOAlLYhFOkkRYJImkJJxSAIx4SD0Rga4ZlgcIAogINw84QIAD4QgQ6LH2Q3E9HMC+fEVch0e4S5iHu5u7uat5OzvgAAAH/AQ3c3f38PDbexER7gHan/dldzN3c1OzbtYlurmbd/WmXpqd1QAFAkiAAlqqdjVVUzNTUzVTVSXmCI+AaTft2pvuc2/amrYqVpq7eW6Wq12y/oEO9Bu6Af1y1lJ7a9pab6331ltLIgA4pYjQ3nsrvdVeS6+l1dzq1koW26qbWa52zvrxpI4O1Ns/pAHt3V/1+x9aLq1cNYwTM7v7A7qW0spWy1bz1vJa89ryJnYubqZb1k+r/van4oo2IIAJqP+UejrXbatbrjmPOcswEMFMOaVwV+21lLqtdVtrvpTtXNf7mlfRUw5VO6/25rRzG1CADjgwAQWon/6t50vd1rpt4+EgIgAGVU7s4dp7K6Vsl7qd63pf1vuyfq7bRezT5k3tw0U/vn9A77eBA4cd/dfb+vp1XbdH6HDrzA/oXPNat93yqVz+reu9+Lvsm9qni+OzAXZzfQEcWIAKtA/v2vnS8tZz7iW3cWCmCGPmuKFb3lpZe760fN+2z239KP53dahj2+O80ytwf/uM+1Y0F61NW7vGqwsoOO3opr1ar9qqtqJt03qv5cN/nigxqJfphEIAAAAASUVORK5CYII=",
  },
  interview: {
    id: "photo-1698047682091-782b1e5c6536",
    src: cdn("photo-1698047682091-782b1e5c6536"),
    alt: "A candidate shaking hands with an interviewer across a table",
    credit: { name: "Resume Genius", url: "https://unsplash.com/@resumegenius?utm_source=lazycv&utm_medium=referral" },
    position: "50% 45%",
    placeholder: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAUCAIAAAAVyRqTAAADDklEQVR42mWV4W7kNhCDOZLv/V/xgBbFtT1ckt3N2tIMyf6Qd5NcDcEGbPgzhxqO4/JyM2xZYhVZrMqq81QsVVEUKVEiSbKqMnOOMY5jv9/f32/v1+vlenl7e329vL5c3l7v12sDDAOwDQCGbfj/B2zABmD8fsS6LIBtSzY3e73zuCVJlESRpMiHZEm09fGt38AAbMkUqzLHsZ1MS1qkVXBW5jKFpERLD65srfJicQMIAyekMue477efmyzbSxTJYlZlZs6clVmZJC0apyXPCk//4qnYlqoy57HfXi5//Nok2j7rZ1bmzDHHnHPMOVkLLQARawXgU/gnQ+zVCHkct8vPP79PbCRhUw+9NeccY45xHDlnZoplOwKttd6itYav9FWQLZKZY39/+edv7MAmlWwWeRox5xxj7OM4xjgqUyTgFtF719Z77601BCzZhnV6scjzuF2+/wAAbMWyRLJqVs2ZY45jjP049nEclVMkgN7btm3f/A3e3Hu0eGzps7FYrDHvbz9O9zdWymZVMrNm5sgHfYy95hQZgd436xsgQBu2cLOxQvTsgKo5xu3H7YEupuT1oHLWST9y7jn3nFNki/C2BdTCLRBA683AI6JFFVmZYxwvVzzRlbK4os25bDlXjspp0REBtgB7tIoI2N3AGgtVxcql6Tj+egZoy5q2T3RlMckUU0o57bSoCBHuTWxqTQ22bJBkJWtFYWYex/4R/60qV9+QSZVUctkEGFBACAUiQJte5ReiSUaxsmbmWiPzvn9Bc6nmEmsVTIQi3BpahxGx8gLbtEoAFLKrqhZ0jswx5/v+/gnNStskqZK5ghCB1qL3gJoDMFogwgFZFGAEpcxc0HPn83q/fFFdK42rjYxTb+/hrYdlBexAa3Hm2bKEoipn5ay5hB85/73VJ7RUz/FkLEFLcoM6LTNgP0YIYNnxaOXVGLNyVB1Zn3cRm3ROPlvwOYZai9ab1eBuBNafwOGn7o+YFLnG72B9+UFsegyB9TbCERER7dzHZsMWFGuICjBkyaeHFEssMckv6P8AGUPEIOGsARIAAAAASUVORK5CYII=",
  },
};

export const UNSPLASH_URL = "https://unsplash.com/?utm_source=lazycv&utm_medium=referral";
