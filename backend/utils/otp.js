const generateOtp = function(length = 6){
    let otp = "";
    for(i=0;i<length;i++){
    otp += Math.floor(Math.random()*10).toString()
    }
    return otp
}

export { generateOtp }