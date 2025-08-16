import axios from "axios";

const Axios = axios.create({
  baseURL: 'https://cp.sirojiddin-attor.uz/api/v1/'
})

export default Axios