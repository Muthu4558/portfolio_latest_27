import React from 'react'

// One stop of the voyage. The text sits on one side and the 3D scene fills the other.
// On phones the scene is on top and the text is below it.
const Stop = ({ id, as: Tag = 'section', text = 'left', width = 'max-w-xl', className = '', children }) => (
  <Tag id={id} data-stop className={`mb-[45svh] flex min-h-svh items-end pt-[50svh] pb-5 lg:items-center lg:pt-24 lg:pb-10 ${className}`}>
    <div className={`wrap flex ${text === 'right' ? 'lg:justify-end' : ''}`}>
      <div data-panel className={`panel w-full max-lg:max-w-none ${width} ${text === 'right' ? 'lg:[--lean:-5deg]' : 'lg:[--lean:5deg]'}`}>
        {children}
      </div>
    </div>
  </Tag>
)

export default Stop
