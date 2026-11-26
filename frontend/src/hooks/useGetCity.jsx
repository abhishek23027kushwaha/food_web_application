import axios from 'axios'
import React, { useEffect } from 'react'
import { serverUrl } from '../App'
import { useDispatch, useSelector } from 'react-redux'
import {  setCurrentAddress, setCurrentCity, setCurrentState, setUserData } from '../redux/userSlice'
import { setAddress, setLocation } from '../redux/mapSlice'

function useGetCity() {
    const dispatch=useDispatch()
    const {userData}=useSelector(state=>state.user)
    const apiKey=import.meta.env.VITE_GEOAPIKEY
    useEffect(()=>{
navigator.geolocation.getCurrentPosition(async (position)=>{
    try {
        console.log(position)
        const latitude=position.coords.latitude
        const longitude=position.coords.longitude
        dispatch(setLocation({lat:latitude,lon:longitude}))
        const result=await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&format=json&apiKey=${apiKey}`)
        console.log(result.data)
        const place=result?.data?.results?.[0]
        const city=(place?.city || place?.county || "Bilaspur").trim()
        dispatch(setCurrentCity(city))
        dispatch(setCurrentState(place?.state || "Chhattisgarh"))
        dispatch(setCurrentAddress(place?.address_line2 || place?.address_line1 || ""))
        dispatch(setAddress(place?.address_line2 || ""))
    } catch (error) {
        console.log(error)
        dispatch(setCurrentCity("Bilaspur"))
    }
}, () => {
    dispatch(setCurrentCity("Bilaspur"))
})
    },[userData])
}

export default useGetCity
